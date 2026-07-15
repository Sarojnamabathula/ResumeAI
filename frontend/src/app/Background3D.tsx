"use client";

import React, { useEffect, useRef } from "react";

interface Node3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  label?: string;
}

interface Document3D {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  rotSpeedX: number;
  rotSpeedY: number;
  width: number;
  height: number;
  color: string;
}

export default function Background3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Setup resize handler
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Setup mouse move handler for 3D parallax tilt
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = (e.clientX - width / 2) * 0.0004;
      mouseRef.current.targetY = (e.clientY - height / 2) * 0.0004;
    };
    window.addEventListener("mousemove", handleMouseMove);

    // Tech keywords relating to the ATS Resume Parser project
    const keywords = [
      "Python", "FastAPI", "React", "TypeScript", "watsonx.ai", 
      "Granite", "Docker", "PostgreSQL", "MongoDB", "Redis", 
      "OCR", "PyMuPDF", "NLP", "ATS", "Resume", "JSON Schema"
    ];

    // Initialize 3D Constellation Nodes
    const nodes: Node3D[] = [];
    const nodeCount = 45;
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: (Math.random() - 0.5) * 800,
        y: (Math.random() - 0.5) * 800,
        z: (Math.random() - 0.5) * 800,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        vz: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 1.5,
        color: i % 3 === 0 ? "#6366f1" : i % 3 === 1 ? "#3b82f6" : "#a855f7",
        label: i < keywords.length ? keywords[i] : undefined
      });
    }

    // Initialize 3D Floating Document Planes
    const docs: Document3D[] = [];
    const docCount = 6;
    for (let i = 0; i < docCount; i++) {
      docs.push({
        x: (Math.random() - 0.5) * 700,
        y: (Math.random() - 0.5) * 700,
        z: (Math.random() - 0.5) * 600,
        rotX: Math.random() * Math.PI * 2,
        rotY: Math.random() * Math.PI * 2,
        rotZ: Math.random() * Math.PI * 2,
        rotSpeedX: (Math.random() - 0.5) * 0.005,
        rotSpeedY: (Math.random() - 0.5) * 0.005,
        width: 60,
        height: 80,
        color: i % 2 === 0 ? "rgba(99, 102, 241, 0.06)" : "rgba(59, 130, 246, 0.06)"
      });
    }

    // 3D Camera Variables
    let rotX = 0;
    let rotY = 0;
    const focalLength = 450;
    const offsetZ = 500;

    // Animation Loop
    const draw = () => {
      ctx.fillStyle = "rgba(10, 15, 26, 1)";
      ctx.fillRect(0, 0, width, height);

      // Smoothly interpolate mouse coordinates for rotation
      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // Base rotation + mouse tilt input
      rotY = mouse.x;
      rotX = mouse.y;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const centerX = width / 2;
      const centerY = height / 2;

      // Project and render Floating Documents
      docs.forEach((doc) => {
        // Move document slowly in 3D
        doc.rotX += doc.rotSpeedX;
        doc.rotY += doc.rotSpeedY;

        // Apply a gentle vertical wave behavior
        doc.y += Math.sin(Date.now() * 0.001 + doc.x) * 0.1;

        // Calculate corners of the document in local space
        const w = doc.width / 2;
        const h = doc.height / 2;
        const corners = [
          { x: -w, y: -h, z: 0 },
          { x: w, y: -h, z: 0 },
          { x: w, y: h, z: 0 },
          { x: -w, y: h, z: 0 }
        ];

        // Rotate corners in local space first
        const cosDX = Math.cos(doc.rotX);
        const sinDX = Math.sin(doc.rotX);
        const cosDY = Math.cos(doc.rotY);
        const sinDY = Math.sin(doc.rotY);
        const cosDZ = Math.cos(doc.rotZ);
        const sinDZ = Math.sin(doc.rotZ);

        const rotatedCorners = corners.map((c) => {
          // Local rot Z
          let x1 = c.x * cosDZ - c.y * sinDZ;
          let y1 = c.x * sinDZ + c.y * cosDZ;
          let z1 = c.z;

          // Local rot X
          let y2 = y1 * cosDX - z1 * sinDX;
          let z2 = y1 * sinDX + z1 * cosDX;
          let x2 = x1;

          // Local rot Y
          let x3 = x2 * cosDY + z2 * sinDY;
          let z3 = -x2 * sinDY + z2 * cosDY;
          let y3 = y2;

          // Add document global position
          return {
            x: x3 + doc.x,
            y: y3 + doc.y,
            z: z3 + doc.z
          };
        });

        // Project rotated corners using camera rotation
        const projectedCorners = rotatedCorners.map((pt) => {
          // Cam rot Y
          const x1 = pt.x * cosY - pt.z * sinY;
          const z1 = pt.x * sinY + pt.z * cosY;

          // Cam rot X
          const y2 = pt.y * cosX - z1 * sinX;
          const z2 = pt.y * sinX + z1 * cosX;

          const depth = z2 + offsetZ;
          if (depth <= 50) return null;

          const scale = focalLength / depth;
          return {
            x: centerX + x1 * scale,
            y: centerY + y2 * scale,
            depth
          };
        });

        // Only draw document if all corners are in front of camera
        if (projectedCorners.every((p) => p !== null)) {
          const pts = projectedCorners as { x: number; y: number; depth: number }[];
          const avgDepth = (pts[0].depth + pts[1].depth + pts[2].depth + pts[3].depth) / 4;
          const opacity = Math.max(0.02, Math.min(0.2, 1 - (avgDepth - 200) / 1000));

          // Fill Document Face
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
          ctx.closePath();
          ctx.fillStyle = doc.color.replace(/[\d.]+\)/, `${opacity})`);
          ctx.fill();

          // Draw Document Border
          ctx.strokeStyle = `rgba(59, 130, 246, ${opacity * 2.2})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Draw mock document horizontal lines representing parsed text lines
          const linesCount = 6;
          ctx.strokeStyle = `rgba(148, 163, 184, ${opacity * 1.5})`;
          for (let l = 1; l <= linesCount; l++) {
            const ratio = l / (linesCount + 1);
            // Interpolate left and right edges
            const lx = pts[0].x + (pts[3].x - pts[0].x) * ratio;
            const ly = pts[0].y + (pts[3].y - pts[0].y) * ratio;
            const rx = pts[1].x + (pts[2].x - pts[1].x) * ratio;
            const ry = pts[1].y + (pts[2].y - pts[1].y) * ratio;

            // Indented parsed text block representation
            const startIndent = 0.15 + Math.random() * 0.05;
            const endIndent = 0.8 - Math.random() * 0.1;

            ctx.beginPath();
            ctx.moveTo(lx + (rx - lx) * startIndent, ly + (ry - ly) * startIndent);
            ctx.lineTo(lx + (rx - lx) * endIndent, ly + (ry - ly) * endIndent);
            ctx.stroke();
          }
        }
      });

      // Update, project, and render Nodes
      const projectedNodes: { x: number; y: number; size: number; depth: number; color: string; label?: string }[] = [];

      nodes.forEach((node) => {
        // Update physics
        node.x += node.vx;
        node.y += node.vy;
        node.z += node.vz;

        // Boundaries check with wrapping
        const bound = 450;
        if (node.x > bound) node.x = -bound;
        if (node.x < -bound) node.x = bound;
        if (node.y > bound) node.y = -bound;
        if (node.y < -bound) node.y = bound;
        if (node.z > bound) node.z = -bound;
        if (node.z < -bound) node.z = bound;

        // Apply camera rotation Y
        const x1 = node.x * cosY - node.z * sinY;
        const z1 = node.x * sinY + node.z * cosY;

        // Apply camera rotation X
        const y2 = node.y * cosX - z1 * sinX;
        const z2 = node.y * sinX + z1 * cosX;

        const depth = z2 + offsetZ;
        if (depth > 50) {
          const scale = focalLength / depth;
          projectedNodes.push({
            x: centerX + x1 * scale,
            y: centerY + y2 * scale,
            size: node.size * scale * 1.5,
            depth,
            color: node.color,
            label: node.label
          });
        }
      });

      // Sort projected nodes by depth so closer elements are drawn on top (Painter's algorithm)
      projectedNodes.sort((a, b) => b.depth - a.depth);

      // Render constellation connections
      ctx.lineWidth = 0.75;
      for (let i = 0; i < projectedNodes.length; i++) {
        const p1 = projectedNodes[i];
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const p2 = projectedNodes[j];

          // Compute 2D distance for rendering threshold
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distSq = dx * dx + dy * dy;
          const maxDistSq = 120 * 120; // threshold connection distance

          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq);
            // Fade out connections based on distance and depth
            const alpha = (1 - dist / 120) * Math.min(1, 400 / ((p1.depth + p2.depth) / 2)) * 0.15;
            if (alpha > 0.01) {
              ctx.strokeStyle = `rgba(148, 163, 184, ${alpha})`;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      // Render Nodes & Labels
      projectedNodes.forEach((node) => {
        // Calculate fade based on depth
        const opacity = Math.max(0.1, Math.min(0.8, 1 - (node.depth - 200) / 900));
        
        // Node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, Math.max(0.5, node.size), 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.globalAlpha = opacity;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Subtle glow ring for labels
        if (node.label) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, Math.max(0.5, node.size) * 2.2, 0, Math.PI * 2);
          ctx.strokeStyle = node.color;
          ctx.globalAlpha = opacity * 0.3;
          ctx.stroke();
          ctx.globalAlpha = 1.0;

          // Draw Text Label next to the node (e.g. FastAPI, Python)
          ctx.font = `semibold ${Math.max(9, Math.min(12, 10 * (focalLength / node.depth)))}px Inter, sans-serif`;
          ctx.fillStyle = `rgba(241, 245, 249, ${opacity * 0.9})`;
          ctx.textAlign = "left";
          ctx.fillText(node.label, node.x + 8, node.y + 3);
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    // Cleanups
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-45"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
