import React, { useEffect, useMemo, useRef } from 'react';
import {
    Canvas,
    extend,
    useFrame,
    useThree,
    type ThreeEvent,
    type ThreeToJSXElements,
} from '@react-three/fiber';
import { useGesture } from '@use-gesture/react';
import * as THREE from 'three/webgpu';

// Point R3F's JSX elements (<mesh>, <meshBasicMaterial>, ...) at the
// three/webgpu classes so they work with WebGPURenderer.
declare module '@react-three/fiber' {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface ThreeElements extends ThreeToJSXElements<typeof THREE> {}
}
extend(THREE as unknown as Parameters<typeof extend>[0]);

export interface RollerEntry {
    name: string;
    title: string;
    img?: string;
    /** Route to open; entries without one only spin to the middle. */
    to?: string;
    /** Greyed-out "coming soon" card that can't be opened. */
    placeholder?: boolean;
}

export interface RollerColors {
    surface: string;
    text: string;
    accent: string;
    font: string;
}

interface ProjectRollerProps {
    entries: RollerEntry[];
    /** Index of the entry the current route shows, or -1. */
    activeIndex: number;
    /** Index of the entry spun to the middle of the drum. */
    centerIndex: number;
    onCenterChange: (index: number) => void;
    onOpen: (index: number) => void;
    colors: RollerColors;
    reducedMotion: boolean;
    /**
     * vertical: the drum turns on a horizontal axis and cards stack top to
     * bottom. horizontal: it turns on a vertical axis, cards run left to right.
     */
    orientation?: Orientation;
}

export type Orientation = 'vertical' | 'horizontal';

// Drum geometry, described for the vertical drum (swap the axes for the
// horizontal one). Camera sits CAMERA_Z from the drum axis, so the drum's
// silhouette is at acos(RADIUS / CAMERA_Z) ≈ 70.5°. With 36° steps the
// neighbours (21°–51°) are fully in view and the next ones (57°–87°) only
// peek over the rim.
const RADIUS = 1;
const CAMERA_Z = 3;
/** Field of view along the drum's turning direction. */
const FOV = 44;
const STEP = THREE.MathUtils.degToRad(36);
const ARC = THREE.MathUtils.degToRad(30);
/** Card length along the turning direction. */
const CARD_ARC_LENGTH = ARC * RADIUS;
const HIDE_BEYOND = THREE.MathUtils.degToRad(95);
const TEXTURE_WIDTH = 640;
const DRAG_THRESHOLD_PX = 5;
/** Wheel distance that turns the drum one card (a mouse notch is ~100px). */
const WHEEL_PX_PER_CARD = 150;
/** How quickly the drum eases to its target (higher is snappier). */
const SETTLE_RATE = 9;
/** Slower easing after a flick, so the drum coasts like it has momentum. */
const COAST_RATE = 3.5;
/** How far ahead a flick is projected: release speed (px/ms) times this. */
const FLICK_PROJECTION_MS = 320;
/** Release speed (px/ms) below which a drag just snaps without coasting. */
const FLICK_MIN_VELOCITY = 0.3;
/** Most cards a single flick can spin. */
const FLICK_MAX_CARDS = 8;

/**
 * A plane bent around the drum's axis (X when vertical, Y when horizontal),
 * centred at angle 0 facing +Z. `across` is the card's size along the axis.
 */
const makeCurvedCard = (across: number, horizontal: boolean): THREE.BufferGeometry => {
    const geometry = horizontal
        ? new THREE.PlaneGeometry(CARD_ARC_LENGTH, across, 24, 1)
        : new THREE.PlaneGeometry(across, CARD_ARC_LENGTH, 1, 24);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
        const phi = (horizontal ? pos.getX(i) : pos.getY(i)) / RADIUS;
        if (horizontal) pos.setX(i, RADIUS * Math.sin(phi));
        else pos.setY(i, RADIUS * Math.sin(phi));
        pos.setZ(i, RADIUS * Math.cos(phi));
    }
    geometry.computeVertexNormals();
    return geometry;
};

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const loadImage = (src: string): Promise<HTMLImageElement> => {
    let promise = imageCache.get(src);
    if (!promise) {
        promise = new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
        imageCache.set(src, promise);
    }
    return promise;
};

const wrapLines = (
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines: number,
): string[] => {
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > maxWidth && line) {
            lines.push(line);
            line = word;
        } else {
            line = next;
        }
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) {
        const kept = lines.slice(0, maxLines);
        kept[maxLines - 1] = `${kept[maxLines - 1].replace(/\s*\S*$/, '')}…`;
        return kept;
    }
    return lines;
};

const drawCard = (
    canvas: HTMLCanvasElement,
    entry: RollerEntry,
    active: boolean,
    colors: RollerColors,
    img: HTMLImageElement | null,
): void => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = colors.surface;
    ctx.fillRect(0, 0, w, h);

    if (img) {
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else if (!entry.placeholder) {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, colors.accent);
        grad.addColorStop(1, colors.text);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
    }

    // Scrim so the title stays legible over any image.
    const scrim = ctx.createLinearGradient(0, h * 0.35, 0, h);
    scrim.addColorStop(0, 'rgba(0,0,0,0)');
    scrim.addColorStop(1, entry.placeholder ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.78)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, w, h);

    const pad = w * 0.06;
    const fontSize = Math.round(w * 0.075);
    ctx.font = `700 ${fontSize}px ${colors.font}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = entry.placeholder ? colors.text : '#FFFFFF';
    const lines = wrapLines(ctx, entry.title, w - pad * 2, 2);
    const lineHeight = fontSize * 1.2;
    if (entry.placeholder) {
        ctx.globalAlpha = 0.55;
        ctx.textAlign = 'center';
        lines.forEach((l, i) =>
            ctx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lineHeight),
        );
        ctx.globalAlpha = 1;
    } else {
        ctx.textAlign = 'left';
        lines.forEach((l, i) =>
            ctx.fillText(l, pad, h - pad - (lines.length - 1 - i) * lineHeight),
        );
    }

    if (active) {
        const border = w * 0.018;
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = border;
        ctx.strokeRect(border / 2, border / 2, w - border, h - border);
    }
};

const applyFov = (camera: THREE.Camera, fov: number): void => {
    const persp = camera as THREE.PerspectiveCamera;
    if (persp.fov === fov) return;
    persp.fov = fov;
    persp.updateProjectionMatrix();
};

const paintTexture = (
    texture: THREE.CanvasTexture,
    aspect: number,
    entry: RollerEntry,
    active: boolean,
    colors: RollerColors,
    img: HTMLImageElement | null,
): void => {
    const canvas = texture.image as HTMLCanvasElement;
    canvas.width = TEXTURE_WIDTH;
    canvas.height = Math.round(TEXTURE_WIDTH / aspect);
    drawCard(canvas, entry, active, colors, img);
    texture.needsUpdate = true;
};

/** Euclidean modulo: wraps any virtual position onto an entry index. */
const wrap = (k: number, n: number): number => ((k % n) + n) % n;

/** The virtual position congruent to `index` that is closest to `from`. */
const nearestPosition = (from: number, index: number, n: number): number => {
    const base = Math.round(from);
    return base + wrap(index - base + Math.floor(n / 2), n) - Math.floor(n / 2);
};

/**
 * Card slots kept around the front of the drum. Slots past ±2 are beyond the
 * rim, so seven covers every visible card for any offset.
 */
const SLOT_OFFSETS = [-3, -2, -1, 0, 1, 2, 3];

interface CardTextureProps {
    texture: THREE.CanvasTexture;
    entry: RollerEntry;
    active: boolean;
    aspect: number;
    colors: RollerColors;
}

/** Paints one entry's card face, repainting once its font and image load. */
const CardTexture: React.FC<CardTextureProps> = ({ texture, entry, active, aspect, colors }) => {
    const invalidate = useThree((s) => s.invalidate);
    useEffect(() => {
        let cancelled = false;
        const paint = (img: HTMLImageElement | null) => {
            if (cancelled) return;
            paintTexture(texture, aspect, entry, active, colors, img);
            invalidate();
        };
        paint(null);
        Promise.all([
            document.fonts?.ready,
            entry.img ? loadImage(entry.img).catch(() => null) : null,
        ]).then(([, img]) => paint(img));
        return () => {
            cancelled = true;
        };
    }, [texture, entry, active, colors, aspect, invalidate]);
    return null;
};

interface SlotProps {
    slotOffset: number;
    entries: RollerEntry[];
    textures: THREE.CanvasTexture[];
    geometry: THREE.BufferGeometry;
    horizontal: boolean;
    offsetRef: React.RefObject<number>;
    onSelect: (position: number, e: ThreeEvent<MouseEvent>) => void;
}

/**
 * One card mesh that rides the drum. Each frame it takes the virtual position
 * nearest its slot and shows the entry that position wraps to, so the drum
 * loops endlessly with any number of entries.
 */
const Slot: React.FC<SlotProps> = ({
    slotOffset,
    entries,
    textures,
    geometry,
    horizontal,
    offsetRef,
    onSelect,
}) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const materialRef = useRef<THREE.MeshBasicMaterial>(null);
    const position = useRef(0);
    const hovered = useRef(false);
    const invalidate = useThree((s) => s.invalidate);
    const n = entries.length;

    useFrame(() => {
        const mesh = meshRef.current;
        const material = materialRef.current;
        if (!mesh || !material) return;
        const offset = offsetRef.current;
        const k = Math.round(offset) + slotOffset;
        position.current = k;
        const angle = (k - offset) * STEP;
        mesh.visible = Math.abs(angle) < HIDE_BEYOND;
        mesh.rotation.set(horizontal ? 0 : angle, horizontal ? angle : 0, 0);
        const texture = textures[wrap(k, n)];
        if (material.map !== texture) {
            material.map = texture;
            material.needsUpdate = true;
        }
        // Fade toward the rim so the middle card reads as the focus.
        const facing = Math.max(0, Math.cos(angle));
        const shade = 0.25 + 0.75 * facing ** 1.6 + (hovered.current ? 0.1 : 0);
        material.color.setScalar(Math.min(1, shade));
    });

    return (
        <mesh
            ref={meshRef}
            geometry={geometry}
            onClick={(e) => onSelect(position.current, e)}
            onPointerOver={(e) => {
                e.stopPropagation();
                hovered.current = true;
                const entry = entries[wrap(position.current, n)];
                document.body.style.cursor = entry.placeholder ? 'default' : 'pointer';
                invalidate();
            }}
            onPointerOut={() => {
                hovered.current = false;
                document.body.style.cursor = '';
                invalidate();
            }}
        >
            <meshBasicMaterial ref={materialRef} toneMapped={false} />
        </mesh>
    );
};

interface DrumProps {
    entries: RollerEntry[];
    activeIndex: number;
    colors: RollerColors;
    reducedMotion: boolean;
    horizontal: boolean;
    /** Virtual (unbounded) position the drum eases toward. */
    targetRef: React.RefObject<number>;
    /** Current easing rate: SETTLE_RATE, or COAST_RATE after a flick. */
    rateRef: React.RefObject<number>;
    initialOffset: number;
    onSelect: (position: number, e: ThreeEvent<MouseEvent>) => void;
}

const Drum: React.FC<DrumProps> = ({
    entries,
    activeIndex,
    colors,
    reducedMotion,
    horizontal,
    targetRef,
    rateRef,
    initialOffset,
    onSelect,
}) => {
    const offsetRef = useRef(initialOffset);
    const { camera, size, invalidate } = useThree();

    // The camera's fov is vertical; on a horizontal drum, derive it so FOV
    // spans the canvas width instead and the rim framing stays the same.
    const viewAspect = size.width / size.height;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / (horizontal ? viewAspect : 1);
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanHalf));
    useEffect(() => {
        applyFov(camera, fov);
        invalidate();
    }, [camera, fov, invalidate]);

    // Fill the canvas across the axis at the front of the drum, but keep
    // cards from turning into thin strips on very long canvases.
    const visibleHeight = 2 * (CAMERA_Z - RADIUS) * tanHalf;
    const visibleAcross = horizontal ? visibleHeight : visibleHeight * viewAspect;
    const across = Math.min(visibleAcross * 0.86, CARD_ARC_LENGTH * 2);
    const geometry = useMemo(() => makeCurvedCard(across, horizontal), [across, horizontal]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    const aspect = horizontal ? CARD_ARC_LENGTH / across : across / CARD_ARC_LENGTH;

    const textures = useMemo(
        () =>
            entries.map(() => {
                const tex = new THREE.CanvasTexture(document.createElement('canvas'));
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.anisotropy = 4;
                return tex;
            }),
        [entries],
    );
    useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

    useFrame((state, delta) => {
        const target = targetRef.current;
        const offset = offsetRef.current;
        const next = reducedMotion
            ? target
            : THREE.MathUtils.damp(offset, target, rateRef.current, delta);
        offsetRef.current = Math.abs(next - target) < 1e-4 ? target : next;
        if (offsetRef.current !== target) state.invalidate();
    });

    return (
        <>
            {entries.map((entry, i) => (
                <CardTexture
                    key={entry.name}
                    texture={textures[i]}
                    entry={entry}
                    active={i === activeIndex}
                    aspect={aspect}
                    colors={colors}
                />
            ))}
            {SLOT_OFFSETS.map((slotOffset) => (
                <Slot
                    key={slotOffset}
                    slotOffset={slotOffset}
                    entries={entries}
                    textures={textures}
                    geometry={geometry}
                    horizontal={horizontal}
                    offsetRef={offsetRef}
                    onSelect={onSelect}
                />
            ))}
        </>
    );
};

/**
 * An endless drum of project cards rendered with React Three Fiber. The
 * centred card faces the viewer, one card on either side is fully visible
 * and the next ones peek over the rim; the last entry wraps around to the
 * first. Scroll, drag or click to spin it.
 */
export const ProjectRoller: React.FC<ProjectRollerProps> = ({
    entries,
    activeIndex,
    centerIndex,
    onCenterChange,
    onOpen,
    colors,
    reducedMotion,
    orientation = 'vertical',
}) => {
    const horizontal = orientation === 'horizontal';
    const n = entries.length;
    const containerRef = useRef<HTMLDivElement>(null);
    // Virtual position: unbounded, wraps onto entries via `wrap`.
    const targetRef = useRef(centerIndex);
    const rateRef = useRef(SETTLE_RATE);
    const invalidateRef = useRef<() => void>(() => {});
    const dragging = useRef(false);

    /** Point the drum at a virtual position; it eases there each frame. */
    const settle = (position: number, rate = SETTLE_RATE) => {
        targetRef.current = position;
        rateRef.current = rate;
        invalidateRef.current();
    };
    /** Snap to the nearest card and report the entry it lands on. */
    const snapTo = (position: number, rate = SETTLE_RATE) => {
        const snapped = Math.round(position);
        settle(snapped, rate);
        if (wrap(snapped, n) !== centerIndex) onCenterChange(wrap(snapped, n));
    };

    // Follow outside changes (route, keyboard focus) the short way round.
    useEffect(() => {
        if (dragging.current) return;
        if (wrap(Math.round(targetRef.current), n) === centerIndex) return;
        targetRef.current = nearestPosition(targetRef.current, centerIndex, n);
        rateRef.current = SETTLE_RATE;
        invalidateRef.current();
    }, [centerIndex, n]);

    const pxPerStep = () => {
        const el = containerRef.current;
        return ((horizontal ? el?.clientWidth : el?.clientHeight) ?? 600) / 3.2;
    };
    const axis = horizontal ? 0 : 1;

    useGesture(
        {
            onDrag: ({ first, last, tap, movement, velocity, direction, memo }) => {
                if (tap) return memo;
                // memo carries the drum position the drag started from.
                const start: number = first ? targetRef.current : memo;
                dragging.current = !last;
                const position = start - movement[axis] / pxPerStep();
                if (!last) {
                    settle(position);
                    return start;
                }
                // Flick: project the release speed forward and let it coast.
                const speed = velocity[axis];
                if (speed < FLICK_MIN_VELOCITY) {
                    snapTo(position);
                    return start;
                }
                const cards = Math.min(
                    (speed * FLICK_PROJECTION_MS) / pxPerStep(),
                    FLICK_MAX_CARDS,
                );
                snapTo(position - direction[axis] * cards, COAST_RATE);
                return start;
            },
            onWheel: ({ event, delta, last }) => {
                // The wheel has rested (~140ms idle): snap to the nearest card.
                if (last) {
                    snapTo(targetRef.current);
                    return;
                }
                // A horizontal drum only takes sideways scrolling (trackpad
                // swipe or shift+wheel), so vertical scrolling moves the page.
                if (horizontal && Math.abs(delta[0]) <= Math.abs(delta[1])) return;
                event.preventDefault();
                // Follow the wheel continuously; the OS supplies trackpad inertia.
                settle(targetRef.current + delta[axis] / WHEEL_PX_PER_CARD);
            },
        },
        {
            target: containerRef,
            // Non-passive so the wheel handler can stop the page from scrolling.
            eventOptions: { passive: false },
            drag: {
                axis: horizontal ? 'x' : 'y',
                filterTaps: true,
                threshold: DRAG_THRESHOLD_PX,
                pointer: { capture: true },
            },
        },
    );

    const onSelect = (position: number, e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        const index = wrap(position, n);
        // R3F reports how far the pointer travelled; ignore clicks that were drags.
        if (e.delta > DRAG_THRESHOLD_PX || entries[index].placeholder) return;
        settle(position);
        onCenterChange(index);
        onOpen(index);
    };

    return (
        <div
            ref={containerRef}
            // Horizontal: touch swipes spin the drum, vertical swipes scroll the page.
            style={{ width: '100%', height: '100%', touchAction: horizontal ? 'pan-y' : 'none' }}
        >
            <Canvas
                flat
                frameloop="demand"
                dpr={[1, 2]}
                gl={async (props) => {
                    // Falls back to a WebGL2 backend where WebGPU is unavailable.
                    const renderer = new THREE.WebGPURenderer({
                        ...(props as THREE.WebGPURendererParameters),
                        antialias: true,
                        alpha: true,
                    });
                    await renderer.init();
                    return renderer;
                }}
                camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.1, far: 10 }}
                onCreated={(state) => {
                    invalidateRef.current = state.invalidate;
                }}
                aria-hidden
            >
                <Drum
                    entries={entries}
                    activeIndex={activeIndex}
                    colors={colors}
                    reducedMotion={reducedMotion}
                    horizontal={horizontal}
                    targetRef={targetRef}
                    rateRef={rateRef}
                    initialOffset={centerIndex}
                    onSelect={onSelect}
                />
            </Canvas>
        </div>
    );
};
