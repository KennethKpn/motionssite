import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ArrowRight, Bookmark, FolderOpen, Search } from 'lucide-react';
import { REALIZATIONS, Realization } from '../data/realizations';
import {
  CameraPose,
  INNER_SLOTS,
  OUTER_SLOTS,
  PRINT_H,
  PRINT_W,
  PRINT_Y,
  R_INNER,
  R_OUTER,
  STEP_ANGLE,
  WALL_H,
  WallSide,
  computeCameraVectors,
  findNearestOuterAngle,
  getFocusPose,
  getWalkOffset,
  getWalkPose,
  interpolateFocusPose,
  lerp,
  shouldGalleryInterceptWheel,
  snapWalkTarget,
} from '../galleryLogic';
import {
  createFloorTexture,
  createHaloTexture,
  createInnerWallTexture,
  createLabelTexture,
  createOuterWallTexture,
  createProjectTexture,
  createShadowTexture,
  getProjectPosterDataUrl,
  paintProjectPoster,
} from '../utils/galleryTextures';
import { ProjectDetailOverlay } from './ProjectDetailOverlay';
import { ProjectListOverlay } from './ProjectListOverlay';
import { SavedSelectionItem, SelectionDrawer } from './SelectionDrawer';

interface SlotMeta {
  slotId: number;
  wall: WallSide;
  slotIndex: number;
  projectIndex: number;
  th: number;
  group: THREE.Group;
  artMesh: THREE.Mesh;
}

const SMALL_SCREEN_QUERY =
  '(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)';

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const name = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      return /SwiftShader|llvmpipe|Software/i.test(name);
    }
  } catch {
    // ignore
  }
  return false;
}

export const CurvedGallerySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<'gallery' | 'list'>('gallery');
  const [focusedSlot, setFocusedSlot] = useState<number | null>(null);
  const [hoveredFocused, setHoveredFocused] = useState(false);
  const [hoveredAny, setHoveredAny] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [veilHidden, setVeilHidden] = useState(false);
  const [uiEntered, setUiEntered] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const [detailProject, setDetailProject] = useState<Realization | null>(null);
  const [flyerSourceRect, setFlyerSourceRect] = useState<DOMRect | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedItems, setSavedItems] = useState<SavedSelectionItem[]>([]);
  const [lastViewedProjectIdx, setLastViewedProjectIdx] = useState(0);

  const initialPosters = useMemo(() => {
    const map: Record<string, string> = {};
    if (typeof document !== 'undefined') {
      for (const item of REALIZATIONS) {
        map[item.slug] = getProjectPosterDataUrl(item);
      }
    }
    return map;
  }, []);
  const [posterUrls, setPosterUrls] = useState<Record<string, string>>(initialPosters);

  // Refs synced into WebGL callbacks without re-creating the Three scene
  const focusedSlotRef = useRef<number | null>(null);
  focusedSlotRef.current = focusedSlot;
  const detailOpenRef = useRef(false);
  detailOpenRef.current = detailProject !== null;
  const listOpenRef = useRef(false);
  listOpenRef.current = viewMode === 'list';
  const drawerOpenRef = useRef(false);
  drawerOpenRef.current = drawerOpen;

  // Mutable 3D engine state
  const engineRef = useRef<{
    camera: THREE.PerspectiveCamera;
    scene: THREE.Scene;
    renderer: THREE.WebGLRenderer;
    slots: SlotMeta[];
    printMeshes: THREE.Mesh[];
    curPose: CameraPose;
    targetTh: number;
    walkOffset: number;
    isPortraitSmall: boolean;
    glide: {
      active: boolean;
      from: CameraPose;
      to: CameraPose;
      startMs: number;
      durationMs: number;
      targetFocusedSlot: number | null;
    } | null;
    intro: {
      started: boolean;
      active: boolean;
      startMs: number;
      durationMs: number;
    };
    requestRender: () => void;
    getCurTh: () => number;
    setTargetTh: (th: number) => void;
    projectMeshRect: (mesh: THREE.Mesh) => DOMRect | null;
    focusSlot: (slotId: number) => void;
    stepBack: () => void;
    snapStep: (dir: 1 | -1) => void;
    focusProjectNearest: (projectIdx: number, instant?: boolean) => void;
    computeFocusedPillPos: (slotId: number) => { x: number; y: number } | null;
  } | null>(null);

  const isSmallPortrait = () => {
    const sm = window.matchMedia(SMALL_SCREEN_QUERY).matches;
    return sm && window.innerHeight >= window.innerWidth;
  };

  // Capture real frames from project MP4s (OrcaDeco, DevConnect) so 3D framed cards display the live sites
  useEffect(() => {
    let disposed = false;
    const cleanups: Array<() => void> = [];

    for (const item of REALIZATIONS) {
      if (!item.videoUrl) continue;

      const vid = document.createElement('video');
      vid.src = item.videoUrl;
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = 'metadata';

      const handleFrameReady = () => {
        if (disposed || vid.readyState < 2 || vid.videoWidth <= 0) return;
        try {
          const freshUrl = getProjectPosterDataUrl(item, vid);
          setPosterUrls((prev) => ({ ...prev, [item.slug]: freshUrl }));

          const engine = engineRef.current;
          if (engine) {
            for (const slot of engine.slots) {
              if (slot.projectIndex === item.id) {
                const mat = slot.artMesh.material as THREE.MeshBasicMaterial;
                if (mat.map && mat.map.image instanceof HTMLCanvasElement) {
                  paintProjectPoster(item, mat.map.image, vid);
                  mat.map.needsUpdate = true;
                }
              }
            }
            engine.requestRender();
          }
        } catch {
          // Ignore cross-frame canvas tainting edge cases if any
        }
      };

      const onMeta = () => {
        try {
          vid.currentTime = 0.55;
        } catch {
          handleFrameReady();
        }
      };

      vid.addEventListener('loadedmetadata', onMeta, { once: true });
      vid.addEventListener('seeked', handleFrameReady, { once: true });
      vid.addEventListener('loadeddata', handleFrameReady, { once: true });

      cleanups.push(() => {
        vid.removeEventListener('loadedmetadata', onMeta);
        vid.removeEventListener('seeked', handleFrameReady);
        vid.removeEventListener('loadeddata', handleFrameReady);
        vid.src = '';
      });
    }

    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  // Build and manage the Three.js curved corridor
  useEffect(() => {
    const container = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const portraitSmall = isSmallPortrait();
    const walkOffset = getWalkOffset(portraitSmall);
    const startWalk = getWalkPose(walkOffset, portraitSmall);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      setVeilHidden(true);
      setUiEntered(true);
      return;
    }

    const gl = renderer.getContext();
    const softwareGl = detectSoftwareGl(gl);
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    renderer.setSize(initW, initH, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfff9ec);
    scene.fog = new THREE.Fog(0xfff9ec, 10, 46);

    const camera = new THREE.PerspectiveCamera(
      initW >= initH ? 56 : 70,
      initW / Math.max(1, initH),
      0.05,
      100
    );

    const hemi = new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55);
    const amb = new THREE.AmbientLight(0xfff6e6, 0.55);
    scene.add(hemi, amb);

    const disposables: Array<{ dispose: () => void }> = [];
    const register = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Room geometry
    const outerTex = register(createOuterWallTexture());
    const outerGeo = register(new THREE.CylinderGeometry(R_OUTER, R_OUTER, WALL_H, 160, 1, true));
    const outerMat = register(new THREE.MeshBasicMaterial({ map: outerTex, side: THREE.BackSide }));
    const outerWall = new THREE.Mesh(outerGeo, outerMat);
    outerWall.position.y = WALL_H / 2;
    scene.add(outerWall);

    const innerTex = register(createInnerWallTexture());
    const innerGeo = register(new THREE.CylinderGeometry(R_INNER, R_INNER, WALL_H, 120, 1, true));
    const innerMat = register(new THREE.MeshBasicMaterial({ map: innerTex, side: THREE.FrontSide }));
    const innerWall = new THREE.Mesh(innerGeo, innerMat);
    innerWall.position.y = WALL_H / 2;
    scene.add(innerWall);

    const floorTex = register(createFloorTexture());
    const floorGeo = register(new THREE.CircleGeometry(R_OUTER, 160));
    const floorMat = register(new THREE.MeshBasicMaterial({ map: floorTex }));
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    scene.add(floorMesh);

    const ceilingGeo = register(new THREE.CircleGeometry(R_OUTER, 160));
    const ceilingMat = register(new THREE.MeshBasicMaterial({ color: 0xfaf1e0, side: THREE.BackSide }));
    const ceilingMesh = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceilingMesh.rotation.x = -Math.PI / 2;
    ceilingMesh.position.y = WALL_H;
    scene.add(ceilingMesh);

    // Shared frame & effect geometries/textures
    const haloTex = register(createHaloTexture());
    const shadowTex = register(createShadowTexture());
    const haloGeo = register(new THREE.PlaneGeometry(2.1 * PRINT_W, 1.75 * PRINT_H));
    const shadowGeo = register(new THREE.PlaneGeometry(1.25 * PRINT_W, 1.18 * PRINT_H));
    const frameGeo = register(new THREE.BoxGeometry(PRINT_W + 0.07, PRINT_H + 0.07, 0.06));
    const artGeo = register(new THREE.PlaneGeometry(PRINT_W, PRINT_H));
    const labelGeo = register(new THREE.PlaneGeometry(0.92, 0.92 * (260 / 640)));

    const haloMat = register(
      new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        depthWrite: false,
        fog: true,
      })
    );
    const shadowMat = register(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const frameMat = register(new THREE.MeshBasicMaterial({ color: 0xd3aa72 }));

    // Per-project artwork and label textures
    const projectArtMats = REALIZATIONS.map((proj) => {
      const { texture } = createProjectTexture(proj, maxAniso);
      register(texture);
      return register(new THREE.MeshBasicMaterial({ map: texture }));
    });

    const projectLabelMats = REALIZATIONS.map((proj) => {
      const tex = register(createLabelTexture(proj, maxAniso));
      return register(new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    });

    const slots: SlotMeta[] = [];
    const printMeshes: THREE.Mesh[] = [];
    let nextSlotId = 0;

    const addWallPrint = (wall: WallSide, slotIndex: number, th: number, projectIndex: number) => {
      const slotId = nextSlotId++;
      const group = new THREE.Group();
      const radius = wall === 'outer' ? R_OUTER - 0.02 : R_INNER + 0.02;
      const gx = radius * Math.cos(th);
      const gz = radius * Math.sin(th);
      group.position.set(gx, 0, gz);

      if (wall === 'outer') {
        group.lookAt(0, 0, 0);
      } else {
        group.lookAt(2 * gx, 0, 2 * gz);
      }

      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.set(0, PRINT_Y + 0.05, 0.005);

      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.set(0.05, PRINT_Y - 0.06, 0.01);

      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.set(0, PRINT_Y, 0.045);

      const artMesh = new THREE.Mesh(artGeo, projectArtMats[projectIndex]);
      artMesh.position.set(0, PRINT_Y, 0.077);
      artMesh.userData = { slotId };

      const label = new THREE.Mesh(labelGeo, projectLabelMats[projectIndex]);
      label.position.set(-PRINT_W / 2 + 0.46, PRINT_Y - PRINT_H / 2 - 0.42, 0.02);

      group.add(halo, shadow, frame, artMesh, label);
      scene.add(group);

      slots.push({ slotId, wall, slotIndex, projectIndex, th, group, artMesh });
      printMeshes.push(artMesh);
    };

    for (let s = 0; s < OUTER_SLOTS; s++) {
      addWallPrint('outer', s, s * STEP_ANGLE, s % REALIZATIONS.length);
    }

    for (let k = 0; k < INNER_SLOTS; k++) {
      const th = (k + 0.5) * ((Math.PI * 2) / INNER_SLOTS);
      addWallPrint('inner', k, th, (k + 4) % REALIZATIONS.length);
    }

    // Re-draw labels and posters once Google Fonts settle so typography is sharp
    let disposed = false;
    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((r) => window.setTimeout(r, 1800)),
      ]).then(() => {
        if (disposed) return;
        REALIZATIONS.forEach((proj, idx) => {
          const freshLabel = createLabelTexture(proj, maxAniso);
          const oldLabelMap = projectLabelMats[idx].map;
          projectLabelMats[idx].map = freshLabel;
          projectLabelMats[idx].needsUpdate = true;
          register(freshLabel);
          if (oldLabelMap) oldLabelMap.dispose();

          const artMap = projectArtMats[idx].map;
          if (artMap && artMap.image instanceof HTMLCanvasElement) {
            paintProjectPoster(proj, artMap.image);
            artMap.needsUpdate = true;
          }
        });
        requestRender();
      });
    }

    // State object for on-demand rendering
    let rafId: number | null = null;
    let lastTime = performance.now();
    let needsRender = true;

    const state = {
      curPose: { ...startWalk },
      targetTh: walkOffset,
      walkOffset,
      isPortraitSmall: portraitSmall,
      glide: null as {
        active: boolean;
        from: CameraPose;
        to: CameraPose;
        startMs: number;
        durationMs: number;
        targetFocusedSlot: number | null;
      } | null,
      intro: {
        started: false,
        active: false,
        startMs: 0,
        durationMs: rm ? 0 : 1400,
      },
    };

    if (!rm) {
      state.curPose = {
        ...startWalk,
        th: walkOffset + 0.16,
        r: startWalk.r - 0.35,
      };
    }

    const applyCameraPose = (pose: CameraPose) => {
      const vec = computeCameraVectors(pose);
      camera.position.set(vec.position[0], vec.position[1], vec.position[2]);
      camera.lookAt(vec.lookAt[0], vec.lookAt[1], vec.lookAt[2]);
    };

    const drawNow = () => {
      applyCameraPose(state.curPose);
      renderer.render(scene, camera);

      // Gentle GPU fence on WebGL2 so screenshots never stall waiting on pipeline
      if (gl instanceof WebGL2RenderingContext) {
        try {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          if (sync) {
            gl.flush();
            gl.deleteSync(sync);
          }
        } catch {
          // ignore
        }
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let moving = false;

      if (state.intro.active) {
        const elapsed = now - state.intro.startMs;
        const t = state.intro.durationMs > 0 ? Math.min(1, elapsed / state.intro.durationMs) : 1;
        const expo = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
        const dest = getWalkPose(state.walkOffset, state.isPortraitSmall);
        state.curPose = {
          ...dest,
          th: lerp(state.walkOffset + 0.16, dest.th, expo),
          r: lerp(dest.r - 0.35, dest.r, expo),
        };
        if (t >= 1) {
          state.intro.active = false;
          state.curPose = { ...dest };
        } else {
          moving = true;
        }
        needsRender = true;
      } else if (state.glide && state.glide.active) {
        const elapsed = now - state.glide.startMs;
        const t =
          state.glide.durationMs > 0 ? Math.min(1, elapsed / state.glide.durationMs) : 1;
        state.curPose = interpolateFocusPose(state.glide.from, state.glide.to, t);
        if (t >= 1) {
          state.curPose = { ...state.glide.to };
          state.glide = null;
        } else {
          moving = true;
        }
        needsRender = true;
      } else if (focusedSlotRef.current === null) {
        const targetWalk = getWalkPose(state.targetTh, state.isPortraitSmall);
        const diff = state.targetTh - state.curPose.th;
        if (rm || Math.abs(diff) < 0.0002) {
          state.curPose = { ...targetWalk };
        } else {
          const factor = 1 - Math.exp(-dt / 0.36);
          state.curPose = {
            ...targetWalk,
            th: state.curPose.th + diff * factor,
          };
          moving = true;
          needsRender = true;
        }
      }

      if (needsRender) {
        needsRender = false;
        drawNow();
        // Update mobile auto-pill position when focused on small screen
        if (focusedSlotRef.current !== null && pillRef.current && window.matchMedia(SMALL_SCREEN_QUERY).matches) {
          const pos = computeFocusedPillPos(focusedSlotRef.current);
          if (pos) {
            pillRef.current.style.left = `${pos.x}px`;
            pillRef.current.style.top = `${pos.y}px`;
          }
        }
      }

      if (moving) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const requestRender = () => {
      if (disposed) return;
      needsRender = true;
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const projectMeshRect = (mesh: THREE.Mesh): DOMRect | null => {
      if (!canvasRef.current) return null;
      camera.updateMatrixWorld();
      mesh.updateMatrixWorld();

      const cRect = canvasRef.current.getBoundingClientRect();
      const hw = PRINT_W / 2;
      const hh = PRINT_H / 2;
      const corners = [
        new THREE.Vector3(-hw, -hh, 0),
        new THREE.Vector3(hw, -hh, 0),
        new THREE.Vector3(hw, hh, 0),
        new THREE.Vector3(-hw, hh, 0),
      ];

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const pt of corners) {
        pt.applyMatrix4(mesh.matrixWorld).project(camera);
        const sx = cRect.left + ((pt.x + 1) / 2) * cRect.width;
        const sy = cRect.top + ((-pt.y + 1) / 2) * cRect.height;
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      }

      if (!Number.isFinite(minX) || maxX <= minX || maxY <= minY) return null;
      return new DOMRect(minX, minY, maxX - minX, maxY - minY);
    };

    const computeFocusedPillPos = (slotId: number) => {
      const slot = slots[slotId];
      if (!slot) return null;
      const rect = projectMeshRect(slot.artMesh);
      if (!rect) return null;
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.55,
      };
    };

    const focusSlot = (slotId: number) => {
      const slot = slots[slotId];
      if (!slot) return;
      state.intro.active = false;
      const dest = getFocusPose(slot.wall, slot.th, state.isPortraitSmall);
      setFocusedSlot(slotId);
      setLastViewedProjectIdx(slot.projectIndex);

      if (rm) {
        state.glide = null;
        state.curPose = { ...dest };
        state.targetTh = dest.th;
        requestRender();
        return;
      }

      state.glide = {
        active: true,
        from: { ...state.curPose },
        to: dest,
        startMs: performance.now(),
        durationMs: 950,
        targetFocusedSlot: slotId,
      };
      requestRender();
    };

    const stepBack = () => {
      if (focusedSlotRef.current === null && !state.glide) return;
      const exitTh = state.curPose.th + state.walkOffset;
      state.targetTh = exitTh;
      const dest = getWalkPose(exitTh, state.isPortraitSmall);
      setFocusedSlot(null);
      setHoveredFocused(false);

      if (rm) {
        state.glide = null;
        state.curPose = { ...dest };
        requestRender();
        return;
      }

      state.glide = {
        active: true,
        from: { ...state.curPose },
        to: dest,
        startMs: performance.now(),
        durationMs: 950,
        targetFocusedSlot: null,
      };
      requestRender();
    };

    const snapStep = (dir: 1 | -1) => {
      if (focusedSlotRef.current !== null) {
        stepBack();
      }
      state.intro.active = false;
      state.targetTh = snapWalkTarget(state.targetTh, state.walkOffset, dir);
      requestRender();
    };

    const focusProjectNearest = (projectIdx: number, instant = false) => {
      const nearestTh = findNearestOuterAngle(
        state.curPose.th,
        projectIdx,
        REALIZATIONS.length
      );
      const match =
        slots.find(
          (s) =>
            s.wall === 'outer' &&
            s.projectIndex === projectIdx &&
            Math.abs(((s.th - nearestTh) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) < 0.05
        ) || slots.find((s) => s.wall === 'outer' && s.projectIndex === projectIdx);

      if (!match) return;
      if (instant || rm) {
        state.glide = null;
        state.curPose = getFocusPose('outer', match.th, state.isPortraitSmall);
        state.targetTh = match.th;
        setFocusedSlot(match.slotId);
        setLastViewedProjectIdx(match.projectIndex);
        requestRender();
      } else {
        focusSlot(match.slotId);
      }
    };

    engineRef.current = {
      camera,
      scene,
      renderer,
      slots,
      printMeshes,
      curPose: state.curPose,
      targetTh: state.targetTh,
      walkOffset: state.walkOffset,
      isPortraitSmall: state.isPortraitSmall,
      glide: state.glide,
      intro: state.intro,
      requestRender,
      getCurTh: () => state.curPose.th,
      setTargetTh: (th: number) => {
        state.intro.active = false;
        state.targetTh = th;
        requestRender();
      },
      projectMeshRect,
      focusSlot,
      stepBack,
      snapStep,
      focusProjectNearest,
      computeFocusedPillPos,
    };

    // Draw initial crisp frame immediately
    drawNow();

    // Start entrance veil/step-in when section enters viewport (or failsafe timer)
    const triggerIntro = () => {
      if (disposed || state.intro.started) return;
      state.intro.started = true;
      setVeilHidden(true);
      setUiEntered(true);
      if (!rm) {
        state.intro.active = true;
        state.intro.startMs = performance.now();
        requestRender();
      } else {
        state.curPose = getWalkPose(state.walkOffset, state.isPortraitSmall);
        requestRender();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (sectionRef.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.2)) {
            triggerIntro();
            observer?.disconnect();
          }
        },
        { threshold: [0.2] }
      );
      observer.observe(sectionRef.current);
    }

    const failsafeTimer = window.setTimeout(triggerIntro, 1200);

    // Resize handling
    const handleResize = () => {
      if (disposed || !canvasWrapRef.current) return;
      const w = canvasWrapRef.current.clientWidth || window.innerWidth;
      const h = canvasWrapRef.current.clientHeight || window.innerHeight;
      state.isPortraitSmall = isSmallPortrait();
      state.walkOffset = getWalkOffset(state.isPortraitSmall);
      camera.fov = w >= h ? 56 : 70;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      requestRender();
    };

    window.addEventListener('resize', handleResize);
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Wheel walking inside Section 2
    const onWheel = (e: WheelEvent) => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const overlayOpen =
        detailOpenRef.current || listOpenRef.current || drawerOpenRef.current;

      if (
        !shouldGalleryInterceptWheel(
          rect.top,
          window.innerHeight,
          overlayOpen,
          focusedSlotRef.current !== null,
          e.deltaY,
          state.targetTh,
          state.walkOffset
        )
      ) {
        return;
      }

      e.preventDefault();
      state.intro.active = false;
      if (focusedSlotRef.current !== null) {
        stepBack();
      }
      const deltaPx = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      state.targetTh -= deltaPx * 0.0016;
      requestRender();
    };

    window.addEventListener('wheel', onWheel, { passive: false });

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
    };
    const onContextRestored = () => requestRender();
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      disposed = true;
      window.clearTimeout(failsafeTimer);
      observer?.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (rafId !== null) cancelAnimationFrame(rafId);
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      });
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  // Keyboard shortcuts when inside Section 2
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpenRef.current || detailOpenRef.current || listOpenRef.current) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          setDetailProject(null);
          setDrawerOpen(false);
          setViewMode('list');
        }
        return;
      }

      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      if (Math.abs(rect.top) > Math.max(40, window.innerHeight * 0.25)) return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setViewMode('list');
        return;
      }

      if (e.key === 'Escape' && focusedSlotRef.current !== null) {
        e.preventDefault();
        engineRef.current?.stepBack();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        engineRef.current?.snapStep(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        engineRef.current?.snapStep(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Pointer drag & click-to-focus / open-detail on canvas
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startTh: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    startTh: 0,
  });

  const raycasterRef = useRef(new THREE.Raycaster());
  const pointerNdcRef = useRef(new THREE.Vector2());

  const raycastPrint = useCallback((clientX: number, clientY: number): SlotMeta | null => {
    const engine = engineRef.current;
    const canvas = canvasRef.current;
    if (!engine || !canvas) return null;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    pointerNdcRef.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdcRef.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycasterRef.current.setFromCamera(pointerNdcRef.current, engine.camera);
    const hits = raycasterRef.current.intersectObjects(engine.printMeshes, false);
    if (!hits.length) return null;

    const hitId = hits[0].object.userData?.slotId;
    if (typeof hitId !== 'number') return null;
    return engine.slots[hitId] || null;
  }, []);

  const openProjectFromSlot = useCallback((slot: SlotMeta) => {
    const engine = engineRef.current;
    const project = REALIZATIONS[slot.projectIndex];
    if (!project) return;
    const rect = engine ? engine.projectMeshRect(slot.artMesh) : null;
    setFlyerSourceRect(rect);
    setLastViewedProjectIdx(project.id);
    setDetailProject(project);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const engine = engineRef.current;
    if (!engine || viewMode !== 'gallery' || detailProject !== null) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startTh: engine.getCurTh(),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const engine = engineRef.current;
    if (!engine || viewMode !== 'gallery' || detailProject !== null) return;

    const drag = dragStateRef.current;
    if (drag.active) {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true;
        setIsDragging(true);
        if (focusedSlotRef.current !== null) {
          engine.stepBack();
        }
      }
      if (drag.moved) {
        const small = window.matchMedia(SMALL_SCREEN_QUERY).matches;
        const sens = small ? 0.0042 : 0.0022;
        const primaryDelta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        engine.setTargetTh(drag.startTh + primaryDelta * sens);
        return;
      }
    }

    const hitSlot = raycastPrint(e.clientX, e.clientY);
    setHoveredAny(hitSlot !== null);

    const isFocusedHit =
      hitSlot !== null &&
      focusedSlotRef.current !== null &&
      hitSlot.slotId === focusedSlotRef.current;

    setHoveredFocused(isFocusedHit);
    if (isFocusedHit && pillRef.current && sectionRef.current) {
      const secRect = sectionRef.current.getBoundingClientRect();
      pillRef.current.style.left = `${e.clientX - secRect.left}px`;
      pillRef.current.style.top = `${e.clientY - secRect.top}px`;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const wasMoved = drag.moved;
    drag.active = false;
    drag.moved = false;
    setIsDragging(false);

    if (wasMoved || viewMode !== 'gallery' || detailProject !== null) return;

    const engine = engineRef.current;
    if (!engine) return;

    const hitSlot = raycastPrint(e.clientX, e.clientY);
    if (hitSlot) {
      if (focusedSlotRef.current === hitSlot.slotId) {
        openProjectFromSlot(hitSlot);
      } else {
        engine.focusSlot(hitSlot.slotId);
      }
    } else if (focusedSlotRef.current !== null) {
      engine.stepBack();
    }
  };

  const handleAddSelection = (
    project: Realization,
    focus: string,
    scope: string,
    delivery: string,
    qty: number
  ) => {
    const key = `${project.slug}::${focus}::${scope}::${delivery}`;
    setSavedItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, priorityCount: Math.min(9, item.priorityCount + qty) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          project,
          focus,
          scope,
          delivery,
          priorityCount: qty,
          addedAt: Date.now(),
        },
      ];
    });
    setDrawerOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setSavedItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, priorityCount: Math.max(0, Math.min(9, item.priorityCount + delta)) }
            : item
        )
        .filter((item) => item.priorityCount > 0)
    );
  };

  const handleRemoveSelection = (key: string) => {
    setSavedItems((prev) => prev.filter((item) => item.key !== key));
  };

  const closeOverlaysToRoom = (targetProjectIdx?: number) => {
    const idx = targetProjectIdx ?? lastViewedProjectIdx;
    setDetailProject(null);
    setViewMode('gallery');
    engineRef.current?.focusProjectNearest(idx);
  };

  const openProjectQuickly = (slug: string) => {
    const target = REALIZATIONS.find((r) => r.slug === slug) || REALIZATIONS[0];
    setViewMode('gallery');
    setFlyerSourceRect(null);
    setLastViewedProjectIdx(target.id);
    setDetailProject(target);
  };

  const savedTotal = savedItems.reduce((acc, item) => acc + item.priorityCount, 0);
  const isOverlayActive = detailProject !== null || viewMode === 'list';

  return (
    <section
      id="gallery-section"
      ref={sectionRef}
      className={`g-root ${uiEntered ? 'is-entered' : ''} ${
        focusedSlot !== null ? 'is-focused' : ''
      } ${isOverlayActive ? 'is-overlay' : ''}`}
      aria-label="Galerie 3D des réalisations de Kenneth KPANOU"
    >
      {/* Top Bar — 3 clean zones: Brand+Return / Center Links / Search+Selection */}
      <header className={`g-nav ${isOverlayActive ? 'is-solid' : ''}`}>
        <div className="g-nav-left">
          <button
            type="button"
            className="g-logo"
            onClick={() => closeOverlaysToRoom()}
          >
            KENNETH KPN
          </button>
          <button
            type="button"
            className="g-hero-return"
            onClick={() => {
              const nav = (window as unknown as { __PORTFOLIO_NAV__?: { toHero: () => void } })
                .__PORTFOLIO_NAV__;
              nav?.toHero();
            }}
          >
            ← Studio
          </button>
        </div>

        <nav className="g-nav-links" aria-label="Navigation galerie">
          <button
            type="button"
            className={viewMode === 'gallery' && !detailProject ? 'is-active' : ''}
            onClick={() => closeOverlaysToRoom()}
          >
            Galerie 3D
          </button>
          <button
            type="button"
            className={viewMode === 'list' && !detailProject ? 'is-active' : ''}
            onClick={() => {
              setDetailProject(null);
              setViewMode('list');
            }}
          >
            Catalogue
          </button>
          <button type="button" onClick={() => openProjectQuickly('marsal')}>
            Marsal
          </button>
          <button type="button" onClick={() => openProjectQuickly('orcadeco')}>
            OrcaDeco
          </button>
          <button type="button" onClick={() => openProjectQuickly('devconnect')}>
            DevConnect
          </button>
          <a
            href="https://github.com/KennethKpn"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <button
            type="button"
            onClick={() => {
              const nav = (window as unknown as { __PORTFOLIO_NAV__?: { toContact: () => void } })
                .__PORTFOLIO_NAV__;
              if (nav?.toContact) nav.toContact();
              else document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Contact
          </button>
        </nav>

        <div className="g-nav-right">
          <button
            type="button"
            className="g-search-trigger"
            onClick={() => {
              setDetailProject(null);
              setViewMode('list');
            }}
            aria-label="Rechercher une réalisation"
          >
            <Search size={13} strokeWidth={1.7} />
            <span>Rechercher…</span>
            <kbd>⌘K</kbd>
          </button>

          <button
            type="button"
            className="g-bag-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Ouvrir votre sélection (${savedTotal})`}
          >
            <FolderOpen size={18} strokeWidth={1.6} />
            {savedTotal > 0 && <span className="g-bag-badge">{savedTotal}</span>}
          </button>
        </div>
      </header>

      {/* Main 3D WebGL Gallery Stage */}
      <div
        id="gallery"
        ref={canvasWrapRef}
        className={`g-stage ${isDragging ? 'is-dragging' : ''} ${
          hoveredAny ? 'is-pointer' : ''
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <canvas ref={canvasRef} className="g-canvas" />
        <div
          className={`g-veil ${veilHidden ? 'is-hidden' : ''}`}
          aria-hidden="true"
        />
        {webglError && (
          <div className="g-fallback">
            <p>
              Le rendu WebGL est indisponible sur ce navigateur. Parcourez le catalogue
              complet des réalisations ci-dessous.
            </p>
            <button type="button" onClick={() => setViewMode('list')}>
              OUVRIR LE CATALOGUE
            </button>
          </div>
        )}
      </div>

      {/* Gallery UI Overlay */}
      <div
        className={`g-ui ${isOverlayActive ? 'is-hidden' : ''}`}
        aria-hidden={isOverlayActive}
      >
        {/* Left Corridor Navigation Arrows */}
        <div className="g-arrows">
          <button
            type="button"
            className="g-arrow-btn"
            onClick={() => engineRef.current?.snapStep(-1)}
            aria-label="Réalisation précédente"
          >
            <ArrowLeft size={19} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            className="g-arrow-btn"
            onClick={() => engineRef.current?.snapStep(1)}
            aria-label="Réalisation suivante"
          >
            <ArrowRight size={19} strokeWidth={1.6} />
          </button>
        </div>

        {/* Right Hint Block */}
        <div className="g-hint">
          <div className="g-mask">
            <span className="g-rise">
              {focusedSlot !== null
                ? 'Cliquez le cadre pour ouvrir la fiche'
                : 'Défilez ou glissez pour avancer'}
            </span>
          </div>
          <div className="g-mask">
            <span className="g-rise">
              {focusedSlot !== null
                ? 'Esc ou clic à côté pour reculer'
                : 'Cliquez une réalisation pour vous approcher'}
            </span>
          </div>
        </div>

        {/* View Mode Switch (Galerie / Liste) */}
        <div className="g-toggle" role="tablist" aria-label="Mode d'affichage">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'gallery'}
            className={viewMode === 'gallery' ? 'is-active' : ''}
            onClick={() => setViewMode('gallery')}
          >
            GALERIE
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            className={viewMode === 'list' ? 'is-active' : ''}
            onClick={() => setViewMode('list')}
          >
            LISTE
          </button>
        </div>

        {/* Bottom-Left Condensed Display Caption */}
        <div className="g-caption">
          <div className="g-mask">
            <div className="g-kicker g-rise">VOUS PARCOUREZ</div>
          </div>
          <div className="g-headline-row">
            <div className="g-mask">
              <h2 className="g-headline g-rise">
                <span>RÉALISATIONS</span>
                <span className="g-headline-mobile-break">CHOISIES</span>
              </h2>
            </div>
            <div className="g-mask g-collection-link-wrap">
              <button
                type="button"
                className="g-collection-link g-rise"
                onClick={() => setViewMode('list')}
              >
                VOIR TOUTE LA COLLECTION →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hover / Mobile Action Indicator for Focused Frame */}
      <div
        ref={pillRef}
        className={`g-open-pill ${
          focusedSlot !== null && hoveredFocused && !isOverlayActive ? 'is-visible' : ''
        } ${focusedSlot !== null && !isOverlayActive ? 'is-focused-mobile' : ''}`}
        onClick={() => {
          if (focusedSlot !== null && engineRef.current) {
            const slot = engineRef.current.slots[focusedSlot];
            if (slot) openProjectFromSlot(slot);
          }
        }}
        role="button"
        tabIndex={focusedSlot !== null && !isOverlayActive ? 0 : -1}
        aria-label="Ouvrir le projet sélectionné"
      >
        <Bookmark size={12} strokeWidth={1.8} />
        <span>OUVRIR LE PROJET</span>
      </div>

      {/* List / Catalog View Overlay */}
      <ProjectListOverlay
        open={viewMode === 'list' && detailProject === null}
        projects={REALIZATIONS}
        posterUrls={posterUrls}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectProject={(project, sourceRect) => {
          setFlyerSourceRect(sourceRect);
          setLastViewedProjectIdx(project.id);
          setDetailProject(project);
        }}
        onBackToGallery={() => closeOverlaysToRoom()}
      />

      {/* Project Case Study Detail Overlay */}
      <ProjectDetailOverlay
        project={detailProject}
        allProjects={REALIZATIONS}
        posterUrls={posterUrls}
        flyerSourceRect={flyerSourceRect}
        isSaved={
          detailProject !== null &&
          savedItems.some((item) => item.project.id === detailProject.id)
        }
        onAddSelection={handleAddSelection}
        onOpenRelated={(relatedProject, sourceRect) => {
          setFlyerSourceRect(sourceRect);
          setLastViewedProjectIdx(relatedProject.id);
          setDetailProject(relatedProject);
        }}
        onClose={() => closeOverlaysToRoom()}
      />

      {/* Shortlisted Selection Drawer */}
      <SelectionDrawer
        open={drawerOpen}
        items={savedItems}
        posterUrls={posterUrls}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveSelection}
        onOpenProject={(proj) => {
          setFlyerSourceRect(null);
          setLastViewedProjectIdx(proj.id);
          setDetailProject(proj);
        }}
      />
    </section>
  );
};
