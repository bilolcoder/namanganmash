import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowRight, Award, Users, Globe, TrendingUp } from 'lucide-react';
import axios from 'axios';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import AOS from "aos";
import "aos/dist/aos.css";
import video from "../components/assets/kkkk.mp4"
import Product from "../pages/homeProduct"
import News from "../pages/homeNews"
import logoImage from "../components/assets/logo.png" // ✅ LOGO RASMINI IMPORT QILISH

// Backend URL
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// =======================
// CounterCard - scroll bilan animatsiya qiluvchi counter
// =======================
const CounterCard = ({ label, value, className = "" }) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => ref.current && observer.unobserve(ref.current);
  }, [hasAnimated]);

  useEffect(() => {
    if (!hasAnimated) return;
    let start = 0;
    const duration = 2000;
    const increment = value / (duration / 30);

    const counter = setInterval(() => {
      start += increment;
      if (start >= value) {
        start = value;
        clearInterval(counter);
      }
      setCount(Math.floor(start));
    }, 30);

    return () => clearInterval(counter);
  }, [hasAnimated, value]);

  return (
    <div
      ref={ref}
      className={`text-center transform hover:scale-105 shadow-lg p-12 rounded-[25px] transition-transform ${className}`}
    >
      <div className={`text-5xl font-bold mb-2 ${className.includes('text-white') ? 'text-white' : 'bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent'}`}>
        {count}+
      </div>
      <div className={className.includes('text-white') ? 'text-white' : 'text-gray-600'}>{label}</div>
    </div>
  );
};

// =======================
// Home Component
// =======================
const Home = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState({ products: 0, news: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const factoryCanvasRef = useRef(null);
  const canvasRef = useRef(null);

  const [showOverlay, setShowOverlay] = useState(true);

  // AOS + Stats yuklash
  useEffect(() => {
    AOS.init({ duration: 1200, once: false, mirror: true });
    setIsVisible(true);
    loadStats();

    if (!canvasRef.current) return;

    // Three.js Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      alpha: true,
      antialias: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Geometrik shakl
    const geometry = new THREE.IcosahedronGeometry(1, 1);
    const material = new THREE.MeshPhongMaterial({
      color: 0x1a5490,
      shininess: 100,
      wireframe: true
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Partikllar
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1000;
    const positions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 10;
    }
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.02,
      color: 0x2c7bc4
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    // Yoritish
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    camera.position.z = 5;

    // Animatsiya
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      mesh.rotation.x += 0.001;
      mesh.rotation.y += 0.002;
      particles.rotation.y += 0.0005;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      geometry.dispose();
      material.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  // Backenddan statistika
  const loadStats = async () => {
    try {
      const [productsRes, newsRes] = await Promise.all([
        axios.get(`${API}/products`),
        axios.get(`${API}/news`)
      ]);
      setStats({ products: productsRes.data.length, news: newsRes.data.length });
    } catch (err) {
      console.error('Stats error:', err);
    }
  };

  // YANGI: 3D Zavod modeli - LOGO RASMI QO'SHILGAN
  useEffect(() => {
    const canvas = factoryCanvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    // ✅ ORQA FON O'CHIRILDI - transparent background
    scene.background = null;
    scene.fog = new THREE.FogExp2(0x0a0a1a, 0.015);

    const camera = new THREE.PerspectiveCamera(55, canvas.clientWidth / canvas.clientHeight, 0.1, 200);
    camera.position.set(45, 30, 45); // Uzoqlashtirildi

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true // ✅ Alpha channel yoqildi
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 6, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.1;
    controls.maxDistance = 100;
    controls.maxPolarAngle = Math.PI / 2.1;

    // YANGI: Raycaster - binolarni click qilish uchun
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // YANGI: Camera positions for each building - YANGILANDI: biroz uzoqroq pozitsiyalar
    const cameraPositions = {
      default: { position: [45, 30, 45], target: [0, 6, 0] }, // Uzoqlashtirildi
      main: { position: [0, 30, 70], target: [0, 6, 0] }, // Uzoqlashtirildi
      left: { position: [-45, 20, 25], target: [-16, 4, -0.5] }, // Uzoqlashtirildi
      right: { position: [45, 20, 25], target: [28, 4, -1] }, // Uzoqlashtirildi
      backLeft: { position: [-45, 20, -45], target: [-28, 3.5, -26] }, // Uzoqlashtirildi
      backRight: { position: [45, 20, -45], target: [28, 3, -30] }, // Uzoqlashtirildi
      backCenter: { position: [0, 25, -90], target: [1, 5.5, -65] } // Uzoqlashtirildi
    };

    // YANGI: Camera animation function - YANGILANDI: faqat bino bosilganda animatsiya
    const animateCameraToPosition = (targetPosition, targetTarget, duration = 2000) => {
      const startPosition = camera.position.clone();
      const startTarget = controls.target.clone();
      const endPosition = new THREE.Vector3(...targetPosition);
      const endTarget = new THREE.Vector3(...targetTarget);

      const startTime = Date.now();

      const animate = () => {
        const currentTime = Date.now();
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Smooth easing function
        const easeProgress = progress < 0.5
          ? 2 * progress * progress
          : -1 + (4 - 2 * progress) * progress;

        // Interpolate position
        camera.position.lerpVectors(startPosition, endPosition, easeProgress);

        // Interpolate target
        controls.target.lerpVectors(startTarget, endTarget, easeProgress);
        controls.update();

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      animate();
    };

    // YANGI: Click event handler - YANGILANDI: bo'sh joyga bosilganda defaultga qaytmaslik
    const handleCanvasClick = (event) => {
      // Calculate mouse position in normalized device coordinates
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      // Update the raycaster
      raycaster.setFromCamera(mouse, camera);

      // Calculate objects intersecting the picking ray
      const intersects = raycaster.intersectObjects(buildingMeshes);

      if (intersects.length > 0) {
        const clickedBuilding = intersects[0].object;

        // Find which building was clicked
        if (clickedBuilding === main) {
          animateCameraToPosition(cameraPositions.main.position, cameraPositions.main.target);
        } else if (clickedBuilding === left) {
          animateCameraToPosition(cameraPositions.left.position, cameraPositions.left.target);
        } else if (clickedBuilding === right) {
          animateCameraToPosition(cameraPositions.right.position, cameraPositions.right.target);
        } else if (clickedBuilding === backLeft) {
          animateCameraToPosition(cameraPositions.backLeft.position, cameraPositions.backLeft.target);
        } else if (clickedBuilding === backRight) {
          animateCameraToPosition(cameraPositions.backRight.position, cameraPositions.backRight.target);
        } else if (clickedBuilding === backCenter) {
          animateCameraToPosition(cameraPositions.backCenter.position, cameraPositions.backCenter.target);
        }
      }
      // YANGILANDI: Bo'sh joyga bosilganda hech narsa qilmaymiz (defaultga qaytmaymiz)
    };

    // Add click event listener
    canvas.addEventListener('click', handleCanvasClick);

    // Yorug'lik
    const hemi = new THREE.HemisphereLight(0xaaaaFF, 0x444466, 0.9);
    scene.add(hemi);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight.position.set(30, 50, 30);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    scene.add(dirLight);

    // Ichki yoritish
    const interiorLight = new THREE.PointLight(0xffffff, 1.2, 50);
    interiorLight.position.set(0, 5, 0);
    scene.add(interiorLight);

    // Yer
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(300, 300),
      new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // DODGER BLUE G'ISHTLI BINO MATERIALLARI - YANGILANDI
    const createBrickMaterial = (baseColor, variation = 0) => {
      // G'isht teksturasi - qo'lda chizilganday
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = 512;
      canvas.height = 512;

      // Asosiy dodger blue rang
      const mainColor = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;
      const darkColor = `rgb(${baseColor.r * 0.7}, ${baseColor.g * 0.7}, ${baseColor.b * 0.7})`;
      const lightColor = `rgb(${Math.min(baseColor.r * 1.3, 255)}, ${Math.min(baseColor.g * 1.3, 255)}, ${Math.min(baseColor.b * 1.3, 255)})`;

      // Asosiy fon
      context.fillStyle = mainColor;
      context.fillRect(0, 0, 512, 512);

      // G'isht oralig'ini chizish - qo'lda chizilganday notekis
      context.strokeStyle = darkColor;
      context.lineWidth = 4;

      // Gorizontal chiziqlar - biroz egri chiziq
      for (let y = 0; y < 512; y += 64) {
        context.beginPath();
        context.moveTo(0, y + Math.sin(y * 0.1) * 2);
        context.lineTo(512, y + Math.cos(y * 0.15) * 2);
        context.stroke();
      }

      // Vertikal chiziqlar - offset bilan va biroz buzlgan
      for (let x = 0; x < 512; x += 128) {
        context.beginPath();
        context.moveTo(x + Math.sin(x * 0.05) * 3, 0);
        context.lineTo(x + Math.cos(x * 0.08) * 3, 512);
        context.stroke();
      }

      // Har bir g'ishtga alohida texture berish
      for (let y = 0; y < 512; y += 64) {
        for (let x = 0; x < 512; x += 128) {
          // Har bir g'ishtga ozgina rang variatsiyasi
          const brickVariation = Math.random() * 0.3 + 0.85;
          context.fillStyle = `rgb(
            ${Math.min(baseColor.r * brickVariation, 255)},
            ${Math.min(baseColor.g * brickVariation, 255)},
            ${Math.min(baseColor.b * brickVariation, 255)}
          )`;

          // G'isht shakli - biroz notekis
          const brickWidth = 120 + Math.random() * 8;
          const brickHeight = 58 + Math.random() * 6;
          const offsetX = (x % 2 === 0) ? 0 : 64; // Ikkinchi rasmdagidek offset

          context.fillRect(
            offsetX + x + 2 + Math.random() * 2,
            y + 2 + Math.random() * 2,
            brickWidth,
            brickHeight
          );

          // G'isht chegarasi
          context.strokeStyle = darkColor;
          context.lineWidth = 1;
          context.strokeRect(
            offsetX + x + 2 + Math.random() * 2,
            y + 2 + Math.random() * 2,
            brickWidth,
            brickHeight
          );
        }
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(8, 8); // Ko'proq takrorlash

      return new THREE.MeshStandardMaterial({
        map: texture,
        color: new THREE.Color(baseColor.r / 255, baseColor.g / 255, baseColor.b / 255),
        metalness: 0.05,
        roughness: 0.9, // Qo'lda chizilganday ko'rinish uchun
        transparent: false,
        opacity: 1.0
      });
    };

    // DODGER BLUE rang (1E90FF)
    const dodgerBlue = { r: 30, g: 144, b: 255 };

    // Asosiy bino materiallari - DODGER BLUE G'ISHTLI
    const mainBrickMat = createBrickMaterial(dodgerBlue);
    const leftBrickMat = createBrickMaterial({ r: 25, g: 134, b: 245 }); // Bir oz to'qroq
    const rightBrickMat = createBrickMaterial({ r: 35, g: 154, b: 265 }); // Bir oz ochroq

    const windowMat = new THREE.MeshStandardMaterial({
      color: 0xffffaa,
      emissive: 0xffdd44,
      emissiveIntensity: 1.5
    });

    // Binolar
    const buildings = [];
    const buildingMeshes = []; // YANGI: Click qilish uchun alohida array
    const addBuilding = (pos, size, material) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
      mesh.position.set(...pos);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      buildings.push({ mesh, size });
      buildingMeshes.push(mesh); // YANGI: Click qilish uchun qo'shish
      return mesh;
    };

    // ════════════════════════════════════════════════════
    // BINOLAR - TO'RTBURCHAK SHAKL
    // ════════════════════════════════════════════════════

    // ASOSIY BINOLAR (old tomondagi)
    const main = addBuilding([0, 6, 0], [40, 12, 22], mainBrickMat);
    const left = addBuilding([-26, 4, -0.5], [26, 8, 18], leftBrickMat);
    const right = addBuilding([28, 4, -1], [16, 8, 20], rightBrickMat);

    // YANGI: ORQA BINOLAR - to'rtburchak shakl yasash uchun
    const backLeft = addBuilding([-28, 3.5, -26], [22, 9, 56], leftBrickMat);    // Chap orqa bino
    const backRight = addBuilding([28, 3, -30], [16, 10, 52], rightBrickMat);  // O'ng orqa bino
    const backCenter = addBuilding([1, 5.5, -65], [38, 11, 22], mainBrickMat);  // Orqa markaziy bino (pastroq)

    // HOVLI o'rtada bo'sh qoladi

    // YANGI: BINOLAR USTIGA TEXT QO'SHISH - TIK TAYOQCHA BILAN
    const createBuildingText = (textUz, textRu, position, rotation = [0, 0, 0]) => {
      // Canvas orqali text yaratish
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = 512;
      canvas.height = 128;

      // Orqa fon - gradient bilan tayoqcha effekti
      const gradient = context.createLinearGradient(0, 0, canvas.width, 0);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
      gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.95)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.9)');

      context.fillStyle = gradient;
      context.fillRect(0, 0, canvas.width, canvas.height);

      // Tayoqcha chegarasi - qalinroq
      context.strokeStyle = '#ffffff';
      context.lineWidth = 3;
      context.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

      // Ichki chegaralar
      context.strokeStyle = '#cccccc';
      context.lineWidth = 1;
      context.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

      // Text
      context.font = 'bold 42px Arial';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#ffffff';
      context.shadowColor = 'rgba(0, 0, 0, 0.8)';
      context.shadowBlur = 4;
      context.shadowOffsetX = 2;
      context.shadowOffsetY = 2;

      // Tilga qarab text
      const currentText = document.documentElement.lang === 'ru' ? textRu : textUz;
      context.fillText(currentText, canvas.width / 2, canvas.height / 2);

      const texture = new THREE.CanvasTexture(canvas);
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
      });

      const geometry = new THREE.PlaneGeometry(8, 2);
      const textMesh = new THREE.Mesh(geometry, material);
      textMesh.position.set(...position);
      textMesh.rotation.set(...rotation);

      // TAYOQCHA (pole) yaratish - TIK HOLATDA
      const poleGeometry = new THREE.CylinderGeometry(0.08, 0.12, 3, 8);
      const poleMaterial = new THREE.MeshStandardMaterial({
        color: 0x222222,
        metalness: 0.4,
        roughness: 0.6
      });

      const pole = new THREE.Mesh(poleGeometry, poleMaterial);

      // Tayoqchani text ostiga joylashtirish - TIK HOLATDA
      pole.position.set(
        position[0],
        position[1] - 1.8, // Textdan pastroq, lekin tik
        position[2]
      );

      // Tayoqchani TIK holatda saqlash
      // pole.rotation.x = 0; // Tik holat

      scene.add(pole);

      // YANGI: Camera tracking uchun object3D qo'shamiz
      textMesh.userData = { isText: true, originalPosition: position.slice(), pole: pole };
      pole.userData = { isPole: true, textMesh: textMesh };

      scene.add(textMesh);
      return { textMesh, pole };
    };

    // YANGI: Text va tayoqchalarni kamera bilan aylantirish funksiyasi
    const updateTextRotation = () => {
      textMeshes.forEach(item => {
        if (item.textMesh.userData.isText) {
          // Textni kamera tomon qaratish - HAR DOIM KAMERAGA YUZLANIB TURISHI UCHUN
          const textPosition = item.textMesh.position.clone();
          const cameraPosition = camera.position.clone();

          // Text va kamera o'rtasidagi vektor
          const direction = new THREE.Vector3()
            .subVectors(cameraPosition, textPosition)
            .normalize();

          // Textni kamera tomon qaratish
          item.textMesh.lookAt(
            textPosition.x + direction.x,
            textPosition.y + direction.y,
            textPosition.z + direction.z
          );

          // Tayoqchani ham text bilan birga harakatlantirish
          if (item.pole) {
            const textWorldPos = new THREE.Vector3();
            item.textMesh.getWorldPosition(textWorldPos);

            // Tayoqchani text ostiga joylashtirish - TIK HOLATDA
            item.pole.position.set(
              textWorldPos.x,
              textWorldPos.y - 1.8, // Textdan pastroq, lekin tik
              textWorldPos.z
            );

            // TAYOQCHANI TIK HOLATDA SAQLASH - KAMERA BILAN AYLANTIRMASLIK
            // Faqatgina text aylanadi, tayoqcha tik qoladi
            item.pole.rotation.set(0, 0, 0); // Tik holatda saqlash
          }
        }
      });
    };

    // Binolar ustiga text va tayoqchalar qo'shish
    const textMeshes = [];

    // Asosiy binolar textlari - Y pozitsiyalarni biroz oshirdim
    textMeshes.push(createBuildingText(
      'ASOSIY BINO', 'ГЛАВНОЕ ЗДАНИЕ',
      [0, 15, 0], [0, 0, 0] // Y qiymatini 15 dan 16 ga oshirdim
    ));

    textMeshes.push(createBuildingText(
      'CHAP BINO', 'ЛЕВОЕ ЗДАНИЕ',
      [-26, 11, 0], [0, 0, 0] // 10.5 dan 11.5 ga
    ));

    textMeshes.push(createBuildingText(
      'O\'NG BINO', 'ПРАВОЕ ЗДАНИЕ',
      [28, 11, 0], [0, 0, 0] // 10.5 dan 11.5 ga
    ));

    // Orqa binolar textlari
    textMeshes.push(createBuildingText(
      'ORQA CHAP BINO', 'ЗАДНЕЕ ЛЕВОЕ ЗДАНИЕ',
      [-28, 11, -26], [0, 0, 0] // 10.5 dan 11.5 ga
    ));

    textMeshes.push(createBuildingText(
      'ORQA O\'NG BINO', 'ЗАДНЕЕ ПРАВОЕ ЗДАНИЕ',
      [28, 11, -30], [0, 0, 0] // 10.4 dan 11.4 ga
    ));

    textMeshes.push(createBuildingText(
      'ORQA MARKAZ', 'ЗАДНИЙ ЦЕНТР',
      [12, 14, -65], [0, 0, 0] // 14 dan 15 ga
    ));

    // Derazalar
    const winGeo = new THREE.BoxGeometry(1.8, 1.8, 0.3);
    buildings.forEach(b => {
      const { w, h, d } = { w: b.size[0], h: b.size[1], d: b.size[2] };
      const cols = Math.floor(w / 3.5);
      const rows = Math.floor(h / 3.5);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const win = new THREE.Mesh(winGeo, windowMat);
          win.position.set(
            b.mesh.position.x - w / 2 + 3 + c * 3.5,
            b.mesh.position.y - h / 2 + 2.5 + r * 3,
            b.mesh.position.z + d / 2 + 0.2
          );
          scene.add(win);
        }
      }
    });

    // Mo'ri (chimney)
    const chimneyMat = new THREE.MeshStandardMaterial({
      color: 0x666666,
      metalness: 0.3,
      roughness: 0.7
    });
    const chimneys = [];
    const addChimney = (parentPos, offset, h = 14, r = 1.3) => {
      const geo = new THREE.CylinderGeometry(r, r, h, 32);
      const mesh = new THREE.Mesh(geo, chimneyMat);
      mesh.position.set(parentPos.x + offset[0], parentPos.y + offset[1] + h / 2, parentPos.z + offset[2]);
      mesh.castShadow = true;
      scene.add(mesh);
      chimneys.push({ mesh, topY: mesh.position.y + h / 2, baseX: mesh.position.x, baseZ: mesh.position.z, radius: r });
    };
    addChimney(main.position, [28, 1, -10]);
    addChimney(left.position, [-3, 4, -8], 11, 1.2);
    addChimney(backCenter.position, [1, 3, -8], 12, 1.2); // Orqa binoga mo'ri

    // Tutun (smoke particles)
    const smoke = [];
    chimneys.forEach(ch => {
      const count = 250;
      const positions = new Float32Array(count * 3);
      const velocities = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const rad = Math.random() * ch.radius;
        positions[i * 3] = ch.baseX + rad * Math.cos(angle);
        positions[i * 3 + 1] = ch.topY + Math.random() * 3;
        positions[i * 3 + 2] = ch.baseZ + rad * Math.sin(angle);
        velocities[i] = 0.015 + Math.random() * 0.02;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xcccccc,
        size: 1.2,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending
      });
      const points = new THREE.Points(geo, mat);
      scene.add(points);
      smoke.push({ points, positions, velocities, baseY: ch.topY - 3, ...ch });
    });

    // Zavod ichidagi uskunalar
    const equipmentGroup = new THREE.Group();

    // 1. Tel yoki mix yasash uskunalari
    const wireMachineMat = new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.6 });
    const dastgohGeo = new THREE.BoxGeometry(3, 4, 3);
    const dastgoh = new THREE.Mesh(dastgohGeo, wireMachineMat);
    dastgoh.position.set(-8, 2, -10);
    equipmentGroup.add(dastgoh);

    const halqaGeo = new THREE.TorusGeometry(0.8, 0.2, 16, 100);
    const halqaMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.9 });
    for (let i = 0; i < 3; i++) {
      const halqa = new THREE.Mesh(halqaGeo, halqaMat);
      halqa.position.set(-8 + i * 1, 4, -10);
      halqa.rotation.x = Math.PI / 2;
      equipmentGroup.add(halqa);
    }

    // 2. Issiq po'lat prokat zavodi
    const prokatPlateGeo = new THREE.BoxGeometry(4, 0.5, 6);
    const prokatPlateMat = new THREE.MeshStandardMaterial({ color: 0xff4500, emissive: 0xff4500, emissiveIntensity: 0.8 });
    const prokatPlate = new THREE.Mesh(prokatPlateGeo, prokatPlateMat);
    prokatPlate.position.set(0, 1, 0);
    equipmentGroup.add(prokatPlate);

    const torchGeo = new THREE.ConeGeometry(0.5, 2, 32);
    const torchMat = new THREE.MeshStandardMaterial({ color: 0x0000ff, emissive: 0x0000ff, emissiveIntensity: 1.2 });
    for (let i = 0; i < 2; i++) {
      const torch = new THREE.Mesh(torchGeo, torchMat);
      torch.position.set(-1 + i * 2, 3, 0);
      torch.rotation.x = Math.PI;
      equipmentGroup.add(torch);
    }

    // 3. Po'lat quvurlar saqlash joyi
    const quvurGeo = new THREE.CylinderGeometry(0.4, 0.4, 10, 32);
    const quvurMat = new THREE.MeshStandardMaterial({ color: 0x808080, metalness: 0.7 });
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 3; j++) {
        const quvur = new THREE.Mesh(quvurGeo, quvurMat);
        quvur.position.set(8 + i * 0.9, 0.4 + j * 0.9, -5);
        quvur.rotation.z = Math.PI / 2;
        equipmentGroup.add(quvur);
      }
    }

    // 4. Issiq po'lat kesish uskunalari
    const relsGeo = new THREE.BoxGeometry(12, 0.3, 0.5);
    const relsMat = new THREE.MeshStandardMaterial({ color: 0xff8c00, emissive: 0xff8c00, emissiveIntensity: 0.6 });
    const rels = new THREE.Mesh(relsGeo, relsMat);
    rels.position.set(0, 0.5, 10);
    equipmentGroup.add(rels);

    const kesishTorchGeo = new THREE.ConeGeometry(0.3, 1.5, 32);
    const kesishTorch = new THREE.Mesh(kesishTorchGeo, torchMat);
    kesishTorch.position.set(0, 2, 10);
    kesishTorch.rotation.x = Math.PI;
    equipmentGroup.add(kesishTorch);

    // Olov particles
    const olovParticlesGeo = new THREE.BufferGeometry();
    const olovCount = 100;
    const olovPositions = new Float32Array(olovCount * 3);
    for (let i = 0; i < olovCount * 3; i++) {
      olovPositions[i] = (Math.random() - 0.5) * 0.5;
    }
    olovParticlesGeo.setAttribute('position', new THREE.BufferAttribute(olovPositions, 3));
    const olovMat = new THREE.PointsMaterial({ color: 0xff4500, size: 0.1, blending: THREE.AdditiveBlending });
    const olovParticles = new THREE.Points(olovParticlesGeo, olovMat);
    olovParticles.position.set(0, 1, 10);
    equipmentGroup.add(olovParticles);

    // 5. Po'lat profil va nur saqlash
    const profilGeo = new THREE.BoxGeometry(8, 0.4, 0.4);
    const profilMat = new THREE.MeshStandardMaterial({ color: 0x696969, metalness: 0.8 });
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const profil = new THREE.Mesh(profilGeo, profilMat);
        profil.position.set(-10, 0.4 + j * 0.5, 5 + i * 0.5);
        equipmentGroup.add(profil);
      }
    }

    equipmentGroup.position.set(0, 0, 0);
    scene.add(equipmentGroup);

    // ✅ YANGILANGAN: LOGO RASMI QO'SHILDI
    const createLogo = () => {
      const textureLoader = new THREE.TextureLoader();

      // Logo rasmni yuklash
      textureLoader.load(logoImage, (texture) => {
        // Texture sifati
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          side: THREE.DoubleSide
        });

        // Logo o'lchamlari - rasm nisbatiga qarab sozlash
        const logoWidth = 4; // Kengligi
        const logoHeight = 3; // Balandligi (nisbatni saqlash uchun)

        const geometry = new THREE.PlaneGeometry(logoWidth, logoHeight);
        const logoMesh = new THREE.Mesh(geometry, material);

        // Logo joylashuvi - asosiy bino oldida
        logoMesh.position.set(-7.5, 10.8, 11.2);
        logoMesh.rotation.x = -0.1;

        scene.add(logoMesh);

        // ✅ YANGI: Logo bilan birga "NAMANGAN MASH" texti ham qo'shish
        const createTextBanner = () => {
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.width = 600;
          canvas.height = 120;

          // Orqa fon to'liq o'chirildi
          context.clearRect(0, 0, canvas.width, canvas.height);

          // Text - KO'K RANGDA
          context.font = 'bold 48px Arial';
          context.textAlign = 'center';
          context.textBaseline = 'middle';
          context.fillStyle = '#2563EB';
          context.shadowColor = 'rgba(0, 0, 0, 0.5)';
          context.shadowBlur = 6;
          context.shadowOffsetX = 3;
          context.shadowOffsetY = 3;

          context.fillText('NAMANGAN MASH', canvas.width / 2, canvas.height / 2);

          const textTexture = new THREE.CanvasTexture(canvas);
          const textMaterial = new THREE.MeshBasicMaterial({
            map: textTexture,
            transparent: true,
            side: THREE.DoubleSide
          });

          const textGeometry = new THREE.PlaneGeometry(20, 4);
          const textMesh = new THREE.Mesh(textGeometry, textMaterial);

          // Textni logodan pastroq joylashtirish
          textMesh.position.set(1.5, 10.5, 11.2);
          textMesh.rotation.x = -0.1;

          scene.add(textMesh);
        };

        createTextBanner();
      });
    };

    // Logoni yaratish
    createLogo();

    // Animatsiya
    const clock = new THREE.Clock();
    let frame;
    const animate = () => {
      const delta = clock.getDelta();
      controls.update();

      // YANGI: Text va tayoqchalarni kamera bilan aylantirish
      updateTextRotation();

      // Uskunalarni animatsiya qilish
      buildings[0].children?.forEach((child, idx) => {
        if (idx > 0) child.rotation.y += delta * 0.5;
      });

      prokatPlate.position.x += delta * 0.3;
      if (prokatPlate.position.x > 5) prokatPlate.position.x = -5;

      equipmentGroup.children[10].rotation.y += delta * 0.2;

      olovParticles.scale.set(1 + Math.sin(clock.elapsedTime * 5) * 0.2, 1 + Math.sin(clock.elapsedTime * 5) * 0.2, 1);

      equipmentGroup.children[15].position.y += Math.sin(clock.elapsedTime) * 0.01;

      // Tutun harakati
      smoke.forEach(s => {
        const pos = s.positions;
        for (let i = 0; i < pos.length / 3; i++) {
          pos[i * 3 + 1] += s.velocities[i] * delta * 25;
          if (pos[i * 3 + 1] > s.baseY + 35) {
            pos[i * 3 + 1] = s.baseY - Math.random() * 4;
            const angle = Math.random() * Math.PI * 2;
            const rad = Math.random() * s.radius;
            pos[i * 3] = s.baseX + rad * Math.cos(angle);
            pos[i * 3 + 2] = s.baseZ + rad * Math.sin(angle);
          }
        }
        s.points.geometry.attributes.position.needsUpdate = true;
      });

      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();

    // Resize
    const resize = () => {
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    };
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('click', handleCanvasClick);
      cancelAnimationFrame(frame);
      renderer.dispose();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
          else o.material.dispose();
        }
      });
    };
  }, []);

  const features = [
    {
      icon: <Award className="w-8 h-8" />,
      title: t('Yuqori sifat', 'Высокое качество'),
      description: t('ISO sertifikatlangan mahsulotlar va xalqaro standartlar', 'Сертифицированные ISO продукты и международные стандарты')
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: t('Tajribali jamoa', 'Опытная команда'),
      description: t('500+ malakali mutaxassislar va muhandislar', 'Более 500 квалифицированных специалистов и инженеров')
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: t('Xalqaro hamkorlik', 'Международное сотрудничество'),
      description: t('30+ mamlakatda ishonchli hamkorlar', 'Надежные партнеры в 30+ странах')
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: t('Innovatsiya', 'Инновации'),
      description: t('Eng zamonaviy texnologiyalar va doimiy rivojlanish', 'Новейшие технологии и постоянное развитие')
    }
  ];

  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.4 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
    };
  }, []);

  const sectionRef2 = useRef(null);
  const [visible2, setVisible2] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setVisible2(entry.isIntersecting);
      },
      { threshold: 0.4 }
    );

    if (sectionRef2.current) {
      observer.observe(sectionRef2.current);
    }

    return () => {
      if (sectionRef2.current) observer.unobserve(sectionRef2.current);
    };
  }, []);

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="bg-[#222] relative min-h-[90vh] flex items-center justify-left overflow-hidden" >
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={video} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <div className=" animate-hero_animated max-sm:px-4 p-7 z-10 text-left rounded-[25px] sm:pl-[-60px]">
          <h1 className={`text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight transition-transform duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            {t('Sanoat kelajagini', "Будущее промышленности")}
            <br />
            <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
              {t('Biz yaratamiz', "Мы создаем")}
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 ml-0 mb-8 max-w-3xl mx-auto">
            {t('Zamonaviy texnologiyalar va innovatsion yechimlar bilan sanoat uskunalari ishlab chiqarishda yetakchi kompaniya', "Ведущая компания по производству промышленного оборудования с использованием современных технологий и инновационными решениями.")}
          </p>
          <div className="flex sm:mr-[100px] items-center justify-left gap-4">
            <Link to="/products" className="group px-8 py-4 max-sm:px-4 max-sm:py-3 max-sm:text-[15px] bg-white text-blue-600 rounded-full font-semibold shadow-2xl hover:shadow-blue-300/50 transform hover:scale-105 transition-all duration-300 flex items-center space-x-2">
              <span>{t('Mahsulotlar', "Продукты")}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 max-sm:w-4 max-sm:h-4 transition-transform" />
            </Link>
            <Link to="/contact" className="px-[50px] max-sm:px-7 max-sm:py-3 max-sm:text-[15px] py-4 bg-transparent border-2 border-white text-white rounded-full font-semibold hover:bg-white hover:text-blue-600 transform hover:scale-105 transition-all duration-300">
              {t('Bog\'lanish', "Связь")}
            </Link>
          </div>
        </div>
      </section>

      {/* New Achievements Section */}
      <section className="py-20 bg-[#4545DA] relative overflow-hidden">
        <canvas className="absolute inset-0 w-full h-full opacity-20" ref={useRef(null)} />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16" data-aos="fade-up" data-aos-delay="100" data-aos-once="true">
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 drop-shadow-lg">
              {t('Bizning yutuqlarimiz', 'Наши достижения')}
            </h2>
            <p className="text-xl text-white max-w-2xl mx-auto">
              {t('NamanganMash zavodining sanoatdagi muvaffaqiyat ko\'rsatkichlari', 'Показатели успеха завода NamanganMash в промышленности')}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className='
                bg-gradient-to-br from-blue-800/20
               to-indigo-900/20 backdrop-blur-xl border border-blue-400/30 rounded-3xl overflow-hidden
               hover:from-blue-600/30 hover:to-indigo-700/30 hover:border-blue-300/50
               transform hover:-translate-y-2 hover:rotate-1 hover:scale-105
               transition-all duration-500 ease-out cursor-pointer
               shadow-[0_10px_30px_rgba(59,130,246,0.2)] hover:shadow-[0_20px_50px_rgba(99,102,241,0.4)]'
              data-aos="zoom-in" data-aos-delay="200" data-aos-once="true">
              <CounterCard className="text-white" label={t('Mahsulotlar', 'Продукты')} value={stats.products} />
            </div>
            <div className='
                bg-gradient-to-br from-blue-800/20
               to-indigo-900/20 backdrop-blur-xl border border-blue-400/30 rounded-3xl overflow-hidden
               hover:from-blue-600/30 hover:to-indigo-700/30 hover:border-blue-300/50
               transform hover:-translate-y-2 hover:rotate-1 hover:scale-105
               transition-all duration-500 ease-out cursor-pointer
               shadow-[0_10px_30px_rgba(59,130,246,0.2)] hover:shadow-[0_20px_50px_rgba(99,102,241,0.4)]'
              data-aos="zoom-in" data-aos-delay="300" data-aos-once="true">
              <CounterCard className="text-white" label={t('Xodimlar', 'Сотрудники')} value={500} />
            </div>
            <div className='
                bg-gradient-to-br from-blue-800/20
               to-indigo-900/20 backdrop-blur-xl border border-blue-400/30 rounded-3xl overflow-hidden
               hover:from-blue-600/30 hover:to-indigo-700/30 hover:border-blue-300/50
               transform hover:-translate-y-2 hover:rotate-1 hover:scale-105
               transition-all duration-500 ease-out cursor-pointer
               shadow-[0_10px_30px_rgba(59,130,246,0.2)] hover:shadow-[0_20px_50px_rgba(99,102,241,0.4)]'
              data-aos="zoom-in" data-aos-delay="400" data-aos-once="true">
              <CounterCard className="text-white" label={t('Mamlakatlar', 'Страны')} value={30} />
            </div>
            <div className='
                bg-gradient-to-br from-blue-800/20
               to-indigo-900/20 backdrop-blur-xl border border-blue-400/30 rounded-3xl overflow-hidden
               hover:from-blue-600/30 hover:to-indigo-700/30 hover:border-blue-300/50
               transform hover:-translate-y-2 hover:rotate-1 hover:scale-105
               transition-all duration-500 ease-out cursor-pointer
               shadow-[0_10px_30px_rgba(59,130,246,0.2)] hover:shadow-[0_20px_50px_rgba(99,102,241,0.4)]'
              data-aos="zoom-in" data-aos-delay="500" data-aos-once="true">
              <CounterCard className="text-white" label={t('Yangiliklar', 'Новости')} value={stats.news} />
            </div>
          </div>
        </div>
      </section>

      {/* 3D Zavod bo'limi - LOGO RASMI QO'SHILGAN */}
      <div className="relative min-h-[83vh] bg-gradient-to-b from-[#222] to-[#4545DA] overflow-hidden">
        <canvas ref={factoryCanvasRef} className="absolute inset-0 w-full h-full" />

        {/* Overlay */}
        {showOverlay && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-40">
            <div className="text-center px-6">
              <div className='flex items-center justify-center'>
              <img src={logoImage} className='mt-[-47px] max-sm:w-14'/>
              <h2 className="text-5xl sm:text-[60px] font-bold text-blue-600 border-b-4 border-blue-600 mb-12 drop-shadow-2xl
              max-sm:text-[30px]">
                NAMANGANMASH
              </h2>
           </div>
              <button
                onClick={() => setShowOverlay(false)}
                className="px-16 py-6 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white text-2xl font-bold sm:px-8 sm:text-[18px] sm:py-3 rounded-full shadow-2xl hover:scale-110 transition-all duration-300
                 max-sm:px-5 max-sm:text-[13px] max-sm:py-3"
              >
                {t("3D Zavodni ko'rish", "Посмотреть 3D завод")}
              </button>
            </div>
          </div>
        )}

        {/* Yopish tugmasi */}
        {!showOverlay && (
          <button
            onClick={() => setShowOverlay(true)}
            className="absolute right-6 top-6 max-sm:px-5 max-sm:py-2 max-sm:text-[15px] z-40 bg-black/50 backdrop-blur-md text-white px-8 py-4 rounded-full border border-white/40 hover:bg-white hover:text-black transition-all text-lg font-medium"
          >
            {t("3Dni tark etish", "Покидая 3D")}
          </button>
        )}
      </div>

      {/* product  */}
      <Product />

      {/* Features Section */}
      <section className="py-20 bg-[#4545DA] relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 drop-shadow-lg">
              {t('Nima uchun bizni tanlashadi?', 'Почему выбирают нас?')}
            </h2>
            <p className="text-xl text-blue-200 max-w-2xl mx-auto">
              {t('Bizning afzalliklarimiz va muvaffaqiyat kalitlari', 'Наши преимущества и ключи к успеху')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                data-aos="fade-up"
                data-aos-delay={index * 100}
                data-aos-once="true"
                className="group relative p-8 bg-gradient-to-br from-blue-800/20
                         to-indigo-900/20 backdrop-blur-xl border border-blue-400/30 rounded-3xl overflow-hidden
                         hover:from-blue-600/30 hover:to-indigo-700/30 hover:border-blue-300/50
                         transform hover:-translate-y-2 hover:rotate-1 hover:scale-105
                         transition-all duration-500 ease-out
                         shadow-[0_10px_30px_rgba(59,130,246,0.2)] hover:shadow-[0_20px_50px_rgba(99,102,241,0.4)]"
              >
                <div className="relative mb-6 z-10">
                  <div className="bg-gradient-to-r text-white from-blue-500 to-indigo-600 rounded-2xl p-4 inline-block shadow-xl group-hover:shadow-2xl group-hover:scale-110 transition-all duration-300">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-3 relative z-10 drop-shadow-md">
                  {feature.title}
                </h3>
                <p className="text-blue-100 text-sm leading-relaxed relative z-10">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-[#4545DA]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold max-sm:text-[25px] max-sm:mb-[1px] text-white mb-6">
            {t('Hamkorlikni boshlaylik', 'Начнем сотрудничество')}
          </h2>
          <p className="text-xl text-blue-100 max-sm:text-[18px] mb-8 max-sm:mb-[15px] max-w-2xl mx-auto">
            {t(
              'Sanoat uskunalari bo\'yicha maslahat va takliflar olish uchun biz bilan bog\'laning',
              'Свяжитесь с нами для консультации и предложений по промышленному оборудованию'
            )}
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center px-8 py-4 bg-white text-blue-600 rounded-full font-semibold shadow-2xl hover:shadow-white/30 transform hover:scale-105 transition-all duration-300 space-x-2
            max-sm:px-4 max-sm:py-3 max-sm:text-[15px]"
          >
            <span>{t('Aloqaga chiqish', 'Связаться')}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
      <News />
    </div>
  );
};

export default Home;
