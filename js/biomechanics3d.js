/**
 * TEAM RIBEIRO - DEADLIFT 3D BIOMECHANICS ENGINE
 * Interactive Three.js WebGL anatomical deadlift simulation with kinetic vectors & GSAP sync
 */

class DeadliftBiomechanics3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.animFrameId = null;
    this.isVisible = false;
    this.isPageHidden = document.hidden;
    this.isContextLost = false;
    this.isInteracting = false;
    this.lastFrameTime = performance.now();
    this.lastActivityTime = performance.now();
    this.resizeTimer = null;
    this.observer = null;

    this.lifterGroup = null;
    this.barbellGroup = null;
    this.vectorGroup = null;
    this.muscleMeshes = [];
    this.joints = {};

    this.currentProgress = 0.0;
    this.targetProgress = 0.0;
    this.isAutoPlaying = false;
    this.autoPlayDir = 1;
    this.autoPlaySpeed = 0.36;
    this.showVectors = true;
    this.lastPhaseKey = null;

    this.phaseData = {
      0.0: {
        title: "Fase 1: Setup & Saída",
        badge: "Fundação Biomecânica",
        cues: [
          {
            label: "Barra colada na tíbia",
            desc: "Braço de momento do joelho minimizado para eficiência máxima de torque."
          },
          {
            label: "Escápulas sobre a barra",
            desc: "Depressão e adução das escápulas; grande dorsal em pré-tensão isométrica."
          },
          {
            label: "Pressão Intra-Abdominal (Core)",
            desc: "Manobra de Valsalva estabilizando a coluna lombar em posição neutra."
          }
        ],
        muscles: ["Isquiotibiais", "Grande Dorsal", "Eretores da Espinha", "Core"]
      },
      0.5: {
        title: "Fase 2: Tração & Transição do Joelho",
        badge: "Transferência de Força",
        cues: [
          {
            label: "Leg Drive (Empurrar o Chão)",
            desc: "Predomínio de extensão de joelhos sem elevar o quadril prematuramente."
          },
          {
            label: "Trajetória Rígida Vertical",
            desc: "A barra sobe em linha perfeitamente perpendicular ao ponto médio dos pés."
          },
          {
            label: "Tensão de Cadeia Posterior",
            desc: "Quadríceps e glúteos dividem a carga com estabilização torácica contínua."
          }
        ],
        muscles: ["Quadríceps", "Glúteo Máximo", "Eretores da Espinha", "Antebraços"]
      },
      1.0: {
        title: "Fase 3: Lockout & Bloqueio",
        badge: "Pico de Tensão & Extensão",
        cues: [
          {
            label: "Extensão Total de Quadril",
            desc: "Glúteos em contração concêntrica máxima sem hiperextensão lombar."
          },
          {
            label: "Caixa Torácica Alta & Ombros",
            desc: "Ombros neutralizados para trás e para baixo, peitoral aberto e firme."
          },
          {
            label: "Estabilidade Articular Completa",
            desc: "Joelhos e quadris travados em harmonia com base plantar sólida."
          }
        ],
        muscles: ["Glúteos", "Trapézio", "Romboide", "Core / Oblíquos"]
      }
    };

    this._onResize = () => {
      if (this.resizeTimer) clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => this.onWindowResize(), 120);
    };

    this._onVisibilityChange = () => {
      this.isPageHidden = document.hidden;
      if (this.isPageHidden) {
        this.pauseLoop();
      } else if (this.isVisible && !this.isContextLost) {
        this.startLoop();
      }
    };

    this._onContextLost = (e) => {
      e.preventDefault();
      this.isContextLost = true;
      this.pauseLoop();
    };

    this._onContextRestored = () => {
      this.isContextLost = false;
      if (this.isVisible && !this.isPageHidden) {
        this.startLoop();
      }
    };

    this.init();
  }

  init() {
    if (typeof THREE === "undefined") {
      this.renderFallback();
      return;
    }

    try {
      this.setupScene();
      this.setupLighting();
      this.createEnvironment();
      this.createBarbell();
      this.createKinematicLifter();
      this.createForceVectors();
      this.setupControls();
      this.setupEventListeners();
      this.setupVisibilityObserver();
      this.updateKinematics(0);
      this.updateFloatingCard(0.0);
      this.precompileShadersIdle();
      this.renderer.render(this.scene, this.camera);
    } catch (_err) {
      this.renderFallback();
    }
  }

  precompileShadersIdle() {
    if (!this.renderer || !this.scene || !this.camera) return;
    const schedule =
      typeof window.requestIdleCallback === "function"
        ? (cb) => window.requestIdleCallback(cb, { timeout: 600 })
        : (cb) => setTimeout(cb, 260);

    schedule(() => {
      if (!this.renderer || !this.scene || !this.camera || this.isContextLost) return;
      try {
        this.renderer.compile(this.scene, this.camera);
        if (!this.animFrameId) {
          this.renderer.render(this.scene, this.camera);
        }
      } catch (_err) {
        // Ignore compilation errors on restricted contexts
      }
    });
  }

  setupScene() {
    const isMobile = window.innerWidth < 640;
    const width = this.container.clientWidth || 320;
    const height = this.container.clientHeight || (isMobile ? 380 : 540);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x070709, 0.045);

    this.camera = new THREE.PerspectiveCamera(isMobile ? 50 : 45, width / height, 0.1, 100);
    if (isMobile) {
      this.camera.position.set(3.8, 1.9, 4.3);
    } else {
      this.camera.position.set(3.4, 1.8, 3.8);
    }

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      stencil: false,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.addEventListener("webglcontextlost", this._onContextLost, false);
    this.renderer.domElement.addEventListener("webglcontextrestored", this._onContextRestored, false);

    this.container.replaceChildren(this.renderer.domElement);
  }

  setupLighting() {
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x16161d, 0.75);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    this.scene.add(keyLight);

    const redRimLight = new THREE.DirectionalLight(0xe50914, 2.5);
    redRimLight.position.set(-3, 3, -3);
    this.scene.add(redRimLight);

    const cyanPoint = new THREE.PointLight(0x00d2ff, 0.8, 8);
    cyanPoint.position.set(0, 0.3, 2.5);
    this.scene.add(cyanPoint);
  }

  createEnvironment() {
    const platformGeo = new THREE.BoxGeometry(3.6, 0.08, 2.8);
    const platformMat = new THREE.MeshStandardMaterial({
      color: 0x141418,
      roughness: 0.8,
      metalness: 0.2
    });
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.position.y = -0.04;
    platform.receiveShadow = true;
    this.scene.add(platform);

    const woodCenterGeo = new THREE.BoxGeometry(1.4, 0.085, 2.78);
    const woodCenterMat = new THREE.MeshStandardMaterial({
      color: 0x1d1d24,
      roughness: 0.6,
      metalness: 0.1
    });
    const woodCenter = new THREE.Mesh(woodCenterGeo, woodCenterMat);
    woodCenter.position.y = -0.035;
    this.scene.add(woodCenter);

    const grid = new THREE.GridHelper(6, 12, 0xe50914, 0x22222a);
    grid.position.y = 0.01;
    this.scene.add(grid);

    const footMat = new THREE.MeshBasicMaterial({ color: 0xe50914, transparent: true, opacity: 0.4 });
    const footGeo = new THREE.BoxGeometry(0.18, 0.01, 0.38);

    const leftStance = new THREE.Mesh(footGeo, footMat);
    leftStance.position.set(-0.24, 0.01, 0);
    this.scene.add(leftStance);

    const rightStance = new THREE.Mesh(footGeo, footMat);
    rightStance.position.set(0.24, 0.01, 0);
    this.scene.add(rightStance);
  }

  createBarbell() {
    this.barbellGroup = new THREE.Group();

    const barGeo = new THREE.CylinderGeometry(0.015, 0.015, 2.2, 20);
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xdde2ea,
      metalness: 0.95,
      roughness: 0.15
    });
    const bar = new THREE.Mesh(barGeo, chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.castShadow = true;
    this.barbellGroup.add(bar);

    const centerKnurlGeo = new THREE.CylinderGeometry(0.0152, 0.0152, 0.15, 14);
    const knurlMat = new THREE.MeshStandardMaterial({ color: 0x888899, metalness: 0.8, roughness: 0.7 });
    const centerKnurl = new THREE.Mesh(centerKnurlGeo, knurlMat);
    centerKnurl.rotation.z = Math.PI / 2;
    this.barbellGroup.add(centerKnurl);

    const plateGeo = new THREE.CylinderGeometry(0.225, 0.225, 0.05, 28);
    const redPlateMat = new THREE.MeshStandardMaterial({
      color: 0xe50914,
      metalness: 0.3,
      roughness: 0.4
    });
    const blackPlateMat = new THREE.MeshStandardMaterial({
      color: 0x16161a,
      metalness: 0.5,
      roughness: 0.5
    });

    const plateSpecs = [
      { x: -0.72, mat: redPlateMat },
      { x: 0.72, mat: redPlateMat },
      { x: -0.78, mat: blackPlateMat },
      { x: 0.78, mat: blackPlateMat }
    ];

    plateSpecs.forEach(({ x, mat }) => {
      const plate = new THREE.Mesh(plateGeo, mat);
      plate.rotation.z = Math.PI / 2;
      plate.position.x = x;
      plate.castShadow = true;
      this.barbellGroup.add(plate);
    });

    const collarGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.035, 14);
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 });

    [-0.83, 0.83].forEach((x) => {
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.rotation.z = Math.PI / 2;
      collar.position.x = x;
      this.barbellGroup.add(collar);
    });

    this.barbellGroup.position.set(0, 0.225, 0);
    this.scene.add(this.barbellGroup);
  }

  createKinematicLifter() {
    this.lifterGroup = new THREE.Group();

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x222228,
      roughness: 0.45,
      metalness: 0.6
    });

    this.activeMuscleMat = new THREE.MeshStandardMaterial({
      color: 0xe50914,
      emissive: 0x990000,
      emissiveIntensity: 0.8,
      roughness: 0.3,
      metalness: 0.4
    });

    const pelvisGeo = new THREE.BoxGeometry(0.32, 0.16, 0.22);
    const pelvis = new THREE.Mesh(pelvisGeo, this.activeMuscleMat);
    pelvis.castShadow = true;
    this.joints.pelvis = pelvis;
    this.lifterGroup.add(pelvis);
    this.muscleMeshes.push(pelvis);

    this.joints.torsoPivot = new THREE.Group();
    pelvis.add(this.joints.torsoPivot);

    const torsoGeo = new THREE.BoxGeometry(0.36, 0.48, 0.24);
    const torso = new THREE.Mesh(torsoGeo, carbonMat);
    torso.position.y = 0.32;
    torso.castShadow = true;
    this.joints.torsoPivot.add(torso);
    this.joints.torso = torso;

    const latsGeo = new THREE.BoxGeometry(0.38, 0.35, 0.08);
    const lats = new THREE.Mesh(latsGeo, this.activeMuscleMat);
    lats.position.set(0, 0.32, -0.1);
    this.joints.torsoPivot.add(lats);
    this.joints.lats = lats;

    const neckGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.12, 12);
    const neck = new THREE.Mesh(neckGeo, carbonMat);
    neck.position.y = 0.62;
    this.joints.torsoPivot.add(neck);

    const headGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const head = new THREE.Mesh(headGeo, carbonMat);
    head.position.y = 0.74;
    this.joints.torsoPivot.add(head);

    const armGeo = new THREE.CylinderGeometry(0.045, 0.038, 0.68, 12);

    this.joints.leftShoulder = new THREE.Group();
    this.joints.leftShoulder.position.set(-0.26, 0.5, 0);
    this.joints.torsoPivot.add(this.joints.leftShoulder);
    const leftArm = new THREE.Mesh(armGeo, carbonMat);
    leftArm.position.y = -0.34;
    leftArm.castShadow = true;
    this.joints.leftShoulder.add(leftArm);

    this.joints.rightShoulder = new THREE.Group();
    this.joints.rightShoulder.position.set(0.26, 0.5, 0);
    this.joints.torsoPivot.add(this.joints.rightShoulder);
    const rightArm = new THREE.Mesh(armGeo, carbonMat);
    rightArm.position.y = -0.34;
    rightArm.castShadow = true;
    this.joints.rightShoulder.add(rightArm);

    const footGeo = new THREE.BoxGeometry(0.12, 0.08, 0.26);
    this.joints.leftFoot = new THREE.Mesh(footGeo, carbonMat);
    this.joints.leftFoot.position.set(-0.24, 0.04, 0);
    this.lifterGroup.add(this.joints.leftFoot);

    this.joints.rightFoot = new THREE.Mesh(footGeo, carbonMat);
    this.joints.rightFoot.position.set(0.24, 0.04, 0);
    this.lifterGroup.add(this.joints.rightFoot);

    const thighGeo = new THREE.CylinderGeometry(0.065, 0.05, 0.44, 12);
    this.joints.leftThigh = new THREE.Mesh(thighGeo, this.activeMuscleMat);
    this.joints.rightThigh = new THREE.Mesh(thighGeo, this.activeMuscleMat);
    this.lifterGroup.add(this.joints.leftThigh);
    this.lifterGroup.add(this.joints.rightThigh);

    const shinGeo = new THREE.CylinderGeometry(0.05, 0.04, 0.42, 12);
    this.joints.leftShin = new THREE.Mesh(shinGeo, carbonMat);
    this.joints.rightShin = new THREE.Mesh(shinGeo, carbonMat);
    this.lifterGroup.add(this.joints.leftShin);
    this.lifterGroup.add(this.joints.rightShin);

    const kneeGeo = new THREE.SphereGeometry(0.06, 12, 12);
    this.joints.leftKnee = new THREE.Mesh(kneeGeo, carbonMat);
    this.joints.rightKnee = new THREE.Mesh(kneeGeo, carbonMat);
    this.lifterGroup.add(this.joints.leftKnee);
    this.lifterGroup.add(this.joints.rightKnee);

    this.scene.add(this.lifterGroup);
  }

  createForceVectors() {
    this.vectorGroup = new THREE.Group();

    const arrowDir = new THREE.Vector3(0, 1, 0);
    const arrowOriginL = new THREE.Vector3(-0.24, 0.08, 0);
    const arrowOriginR = new THREE.Vector3(0.24, 0.08, 0);

    this.arrowL = new THREE.ArrowHelper(arrowDir, arrowOriginL, 0.55, 0xe50914, 0.12, 0.06);
    this.arrowR = new THREE.ArrowHelper(arrowDir, arrowOriginR, 0.55, 0xe50914, 0.12, 0.06);
    this.vectorGroup.add(this.arrowL);
    this.vectorGroup.add(this.arrowR);

    const laserMat = new THREE.LineDashedMaterial({
      color: 0x00ff88,
      dashSize: 0.05,
      gapSize: 0.03,
      linewidth: 2
    });
    const laserGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 1.8, 0)
    ]);
    const laserLine = new THREE.Line(laserGeo, laserMat);
    laserLine.computeLineDistances();
    this.vectorGroup.add(laserLine);

    const cogGeo = new THREE.RingGeometry(0.08, 0.12, 28);
    const cogMat = new THREE.MeshBasicMaterial({ color: 0x00d2ff, side: THREE.DoubleSide });
    const cog = new THREE.Mesh(cogGeo, cogMat);
    cog.rotation.x = Math.PI / 2;
    cog.position.set(0, 0.015, 0);
    this.vectorGroup.add(cog);

    this.scene.add(this.vectorGroup);
  }

  setupControls() {
    if (typeof THREE.OrbitControls !== "undefined") {
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
      this.controls.minDistance = 2.0;
      this.controls.maxDistance = 7.0;
      this.controls.maxPolarAngle = Math.PI / 2 + 0.05;
      this.controls.target.set(0, 0.75, 0);
      this.controls.enableZoom = false;
      this.controls.addEventListener("start", () => {
        this.isInteracting = true;
        this.wakeLoop();
      });
      this.controls.addEventListener("end", () => {
        this.isInteracting = false;
        this.lastActivityTime = performance.now();
      });
      this.controls.addEventListener("change", () => {
        this.wakeLoop();
      });
      this.controls.update();
    }
  }

  onWindowResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const isMobile = window.innerWidth < 640;
    const width = this.container.clientWidth || 320;
    const height = this.container.clientHeight || (isMobile ? 380 : 540);

    this.camera.aspect = width / height;
    this.camera.fov = isMobile ? 50 : 45;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    if (this.controls) {
      this.controls.update();
    }
    if (!this.animFrameId && !this.isContextLost) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  setupEventListeners() {
    window.addEventListener("resize", this._onResize, { passive: true });
    document.addEventListener("visibilitychange", this._onVisibilityChange);

    const phaseBtns = document.querySelectorAll("[data-phase-btn]");
    phaseBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const phaseVal = parseFloat(btn.getAttribute("data-phase-btn"));
        this.isAutoPlaying = false;
        this.updatePlayBtnState();
        this.setPhase(phaseVal);

        phaseBtns.forEach((b) => {
          b.classList.remove("active-phase", "bg-red-600", "text-white");
          b.classList.add("text-gray-400");
        });
        btn.classList.remove("text-gray-400");
        btn.classList.add("active-phase");
      });
    });

    const scrubber = document.getElementById("deadlift-scrubber");
    if (scrubber) {
      scrubber.addEventListener("input", (e) => {
        this.isAutoPlaying = false;
        this.updatePlayBtnState();
        this.setPhase(parseFloat(e.target.value));
      });
    }

    const playBtn = document.getElementById("deadlift-play-toggle");
    if (playBtn) {
      playBtn.addEventListener("click", () => {
        this.isAutoPlaying = !this.isAutoPlaying;
        this.updatePlayBtnState();
        if (this.isAutoPlaying && this.isVisible && !this.isPageHidden) {
          this.startLoop();
        }
      });
    }

    const vectorToggle = document.getElementById("deadlift-vector-toggle");
    if (vectorToggle) {
      vectorToggle.addEventListener("click", () => {
        this.showVectors = !this.showVectors;
        if (this.vectorGroup) this.vectorGroup.visible = this.showVectors;
        vectorToggle.classList.toggle("bg-red-600", this.showVectors);
        vectorToggle.classList.toggle("text-white", this.showVectors);
        vectorToggle.setAttribute("aria-pressed", String(this.showVectors));
        this.wakeLoop();
      });
    }

    const camPresets = document.querySelectorAll("[data-cam-preset]");
    camPresets.forEach((presetBtn) => {
      presetBtn.addEventListener("click", () => {
        const mode = presetBtn.getAttribute("data-cam-preset");
        this.setCameraPreset(mode);
        camPresets.forEach((p) => p.classList.remove("active-cam"));
        presetBtn.classList.add("active-cam");
      });
    });
  }

  setCameraPreset(mode) {
    if (!this.controls || typeof gsap === "undefined") return;

    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    let targetPos = { x: 3.4, y: 1.8, z: 3.8 };
    const lookTarget = { x: 0, y: 0.75, z: 0 };

    if (mode === "sagittal") {
      targetPos = { x: 4.8, y: 0.85, z: 0.05 };
    } else if (mode === "front") {
      targetPos = { x: 0.05, y: 1.0, z: 4.6 };
    } else if (mode === "perspective") {
      targetPos = { x: 3.2, y: 1.7, z: 3.5 };
    }

    this.wakeLoop();

    gsap.to(this.camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 1.1,
      ease: "power2.inOut",
      onUpdate: () => {
        this.controls.update();
        this.wakeLoop();
      }
    });

    gsap.to(this.controls.target, {
      x: lookTarget.x,
      y: lookTarget.y,
      z: lookTarget.z,
      duration: 1.1,
      ease: "power2.inOut",
      onUpdate: () => {
        this.controls.update();
        this.wakeLoop();
      }
    });
  }

  updatePlayBtnState() {
    const playBtn = document.getElementById("deadlift-play-toggle");
    if (!playBtn) return;

    const icon = document.createElement("i");
    icon.setAttribute("data-lucide", this.isAutoPlaying ? "pause-circle" : "play");
    icon.className = this.isAutoPlaying ? "w-3.5 h-3.5 text-red-400" : "w-3.5 h-3.5 text-red-500";

    const label = document.createElement("span");
    label.textContent = this.isAutoPlaying ? "Pausar" : "Execução Contínua";

    playBtn.replaceChildren(icon, label);
    playBtn.classList.toggle("border-red-500", this.isAutoPlaying);
    playBtn.classList.toggle("text-red-400", this.isAutoPlaying);
    playBtn.setAttribute("aria-pressed", String(this.isAutoPlaying));

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({ nodes: [playBtn] });
    }
  }

  setPhase(val) {
    this.targetProgress = Math.max(0, Math.min(1, val));
    this.wakeLoop();

    const scrubber = document.getElementById("deadlift-scrubber");
    if (scrubber && Math.abs(parseFloat(scrubber.value) - val) > 0.01) {
      scrubber.value = String(val);
    }

    let key = 0.0;
    if (val > 0.75) key = 1.0;
    else if (val > 0.25) key = 0.5;

    if (key !== this.lastPhaseKey) {
      this.lastPhaseKey = key;
      this.updateFloatingCard(key);
      this.syncPhaseButtons(key);
    }
  }

  syncPhaseButtons(activeKey) {
    const phaseBtns = document.querySelectorAll("[data-phase-btn]");
    phaseBtns.forEach((btn) => {
      const btnVal = parseFloat(btn.getAttribute("data-phase-btn"));
      const isMatch = Math.abs(btnVal - activeKey) < 0.05;
      btn.classList.toggle("active-phase", isMatch);
      btn.classList.toggle("text-gray-400", !isMatch);
    });
  }

  updateFloatingCard(phaseKey) {
    const data = this.phaseData[phaseKey];
    if (!data) return;

    const titleEl = document.getElementById("3d-card-title");
    const badgeEl = document.getElementById("3d-card-badge");
    const cuesContainer = document.getElementById("3d-card-cues");
    const musclesContainer = document.getElementById("3d-card-muscles");

    if (titleEl) titleEl.textContent = data.title;
    if (badgeEl) badgeEl.textContent = data.badge;

    if (cuesContainer) {
      const cueFrag = document.createDocumentFragment();
      data.cues.forEach((c) => {
        const row = document.createElement("div");
        row.className = "flex items-start gap-2 text-xs text-gray-300";

        const dot = document.createElement("span");
        dot.className = "w-1.5 h-1.5 rounded-full bg-red-600 mt-1.5 shrink-0";

        const body = document.createElement("div");
        const strong = document.createElement("strong");
        strong.className = "text-white block font-semibold";
        strong.textContent = c.label;

        const desc = document.createElement("span");
        desc.className = "text-gray-400";
        desc.textContent = c.desc;

        body.append(strong, desc);
        row.append(dot, body);
        cueFrag.appendChild(row);
      });
      cuesContainer.replaceChildren(cueFrag);
    }

    if (musclesContainer) {
      const muscleFrag = document.createDocumentFragment();
      data.muscles.forEach((m) => {
        const chip = document.createElement("span");
        chip.className =
          "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-950/60 border border-red-800/40 text-red-300";
        chip.textContent = m;
        muscleFrag.appendChild(chip);
      });
      musclesContainer.replaceChildren(muscleFrag);
    }
  }

  updateKinematics(p) {
    const barY = 0.225 + (0.88 - 0.225) * p;
    this.barbellGroup.position.y = barY;

    const pelvisY = 0.52 + (0.94 - 0.52) * p;
    const pelvisZ = -0.32 * (1 - p);
    this.joints.pelvis.position.set(0, pelvisY, pelvisZ);

    const torsoRotX = 0.78 * (1 - p);
    this.joints.torsoPivot.rotation.x = torsoRotX;

    const armAngle = -torsoRotX * 0.95;
    this.joints.leftShoulder.rotation.x = armAngle;
    this.joints.rightShoulder.rotation.x = armAngle;

    const kneeY = 0.4 + (0.48 - 0.4) * p;
    const kneeZ = 0.08 * (1 - p);

    this.joints.leftKnee.position.set(-0.24, kneeY, kneeZ);
    this.joints.rightKnee.position.set(0.24, kneeY, kneeZ);

    this.orientSegment(
      this.joints.leftThigh,
      new THREE.Vector3(-0.24, pelvisY, pelvisZ),
      this.joints.leftKnee.position
    );
    this.orientSegment(
      this.joints.rightThigh,
      new THREE.Vector3(0.24, pelvisY, pelvisZ),
      this.joints.rightKnee.position
    );

    this.orientSegment(
      this.joints.leftShin,
      this.joints.leftKnee.position,
      new THREE.Vector3(-0.24, 0.08, 0)
    );
    this.orientSegment(
      this.joints.rightShin,
      this.joints.rightKnee.position,
      new THREE.Vector3(0.24, 0.08, 0)
    );

    if (this.activeMuscleMat) {
      const intensity = 0.6 + Math.sin(p * Math.PI) * 0.8;
      this.activeMuscleMat.emissiveIntensity = intensity;
    }

    if (this.arrowL && this.arrowR) {
      const forceScale = 0.45 + (1 - p * 0.5) * 0.35;
      this.arrowL.setLength(forceScale, 0.12, 0.06);
      this.arrowR.setLength(forceScale, 0.12, 0.06);
    }
  }

  orientSegment(mesh, pointA, pointB) {
    const dir = new THREE.Vector3().subVectors(pointB, pointA);
    const len = dir.length();
    mesh.position.copy(pointA).addScaledVector(dir, 0.5);
    mesh.scale.set(1, len / 0.44, 1);

    const up = new THREE.Vector3(0, 1, 0);
    mesh.quaternion.setFromUnitVectors(up, dir.clone().normalize());
  }

  setupVisibilityObserver() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible && !this.isPageHidden && !this.isContextLost) {
            this.startLoop();
          } else {
            this.pauseLoop();
          }
        });
      },
      { threshold: 0.1 }
    );

    this.observer.observe(this.container);
  }

  wakeLoop() {
    this.lastActivityTime = performance.now();
    if (this.isVisible && !this.isPageHidden && !this.isContextLost) {
      this.startLoop();
    }
  }

  startLoop() {
    if (this.animFrameId || !this.renderer || this.isContextLost || this.isPageHidden) return;
    this.lastFrameTime = performance.now();
    this.lastActivityTime = this.lastFrameTime;
    this.animFrameId = requestAnimationFrame((now) => this.render(now));
  }

  pauseLoop() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  render(now = performance.now()) {
    if (!this.isVisible || this.isPageHidden || this.isContextLost) {
      this.animFrameId = null;
      return;
    }

    const dt = Math.min(Math.max((now - this.lastFrameTime) / 1000, 0.001), 0.05);
    this.lastFrameTime = now;

    if (this.isAutoPlaying) {
      this.lastActivityTime = now;
      this.targetProgress += this.autoPlaySpeed * this.autoPlayDir * dt;
      if (this.targetProgress >= 1.0) {
        this.targetProgress = 1.0;
        this.autoPlayDir = -1;
      } else if (this.targetProgress <= 0.0) {
        this.targetProgress = 0.0;
        this.autoPlayDir = 1;
      }
      this.setPhase(this.targetProgress);
    }

    const lerpFactor = 1 - Math.exp(-8.5 * dt);
    const delta = (this.targetProgress - this.currentProgress) * lerpFactor;
    if (Math.abs(delta) > 0.0005) {
      this.currentProgress += delta;
      this.updateKinematics(this.currentProgress);
      this.lastActivityTime = now;
    }

    if (this.controls) {
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);

    // Idle sleep: suspend rAF loop after 900ms of complete stillness
    if (!this.isAutoPlaying && !this.isInteracting && Math.abs(delta) <= 0.0005 && now - this.lastActivityTime > 900) {
      this.animFrameId = null;
      return;
    }

    this.animFrameId = requestAnimationFrame((t) => this.render(t));
  }

  destroy() {
    this.pauseLoop();
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    if (this.observer) this.observer.disconnect();
    window.removeEventListener("resize", this._onResize);
    document.removeEventListener("visibilitychange", this._onVisibilityChange);

    if (this.renderer && this.renderer.domElement) {
      this.renderer.domElement.removeEventListener("webglcontextlost", this._onContextLost);
      this.renderer.domElement.removeEventListener("webglcontextrestored", this._onContextRestored);
    }

    if (this.controls) this.controls.dispose();
    if (this.scene) {
      this.scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
    if (this.renderer) this.renderer.dispose();
  }

  renderFallback() {
    const wrapper = document.createElement("div");
    wrapper.className =
      "w-full h-full flex flex-col items-center justify-center p-6 text-center bg-zinc-950/90 rounded-2xl border border-red-900/40";

    const badgeWrap = document.createElement("div");
    badgeWrap.className =
      "w-16 h-16 rounded-full bg-red-600/20 border border-red-500 flex items-center justify-center mb-4 text-red-500";
    const icon = document.createElement("i");
    icon.setAttribute("data-lucide", "activity");
    icon.className = "w-8 h-8";
    badgeWrap.appendChild(icon);

    const heading = document.createElement("h4");
    heading.className = "text-xl font-bold text-white mb-2 uppercase tracking-wide";
    heading.textContent = "Módulo Biomecânico Ativo";

    const desc = document.createElement("p");
    desc.className = "text-sm text-gray-400 max-w-md mb-4";
    desc.textContent =
      "Análise cinética dos 3 momentos do Levantamento Terra: Saída com ativação de dorsais, tração com leg-drive e bloqueio de glúteos.";

    const pills = document.createElement("div");
    pills.className = "flex gap-2";
    ["Setup", "Tração", "Lockout"].forEach((name) => {
      const span = document.createElement("span");
      span.className =
        "px-3 py-1 bg-red-900/40 border border-red-600/30 rounded-full text-xs text-red-300 font-semibold";
      span.textContent = name;
      pills.appendChild(span);
    });

    wrapper.append(badgeWrap, heading, desc, pills);
    this.container.replaceChildren(wrapper);

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({ nodes: [wrapper] });
    }
  }
}

window.DeadliftBiomechanics3D = DeadliftBiomechanics3D;
