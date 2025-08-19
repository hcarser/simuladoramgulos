 // --- CONFIGURACIÓN INICIAL ---
        const canvas = document.getElementById('shapeCanvas');
        const ctx = canvas.getContext('2d');
        const shapeSelector = document.getElementById('shapeSelector');
        const angleSumEl = document.getElementById('angleSum');
        const angleEditor = document.getElementById('angleEditor');

        let vertices = [];
        let anglePositions = []; // Almacena las coordenadas de los textos de los ángulos
        let draggingVertex = -1;
        let editingAngleIndex = -1;
        let currentShape = 'triangle';
        let initialCanvasSize = { width: 800, height: 600 };

        // --- GENERADOR DE POLÍGONOS REGULARES ---
        function generateRegularPolygon(sides) {
            const points = [];
            const centerX = initialCanvasSize.width / 2;
            const centerY = initialCanvasSize.height / 2;
            const radius = Math.min(centerX, centerY) * 0.75;
            const angleStep = (2 * Math.PI) / sides;
            const startAngle = -Math.PI / 2;

            for (let i = 0; i < sides; i++) {
                points.push({
                    x: centerX + radius * Math.cos(startAngle + i * angleStep),
                    y: centerY + radius * Math.sin(startAngle + i * angleStep)
                });
            }
            return points;
        }

        const initialShapes = {
            triangle: generateRegularPolygon(3),
            quadrilateral: generateRegularPolygon(4),
            parallelogram: [{ x: 250, y: 200 }, { x: 550, y: 200 }, { x: 550, y: 400 }, { x: 250, y: 400 }],
            pentagon: generateRegularPolygon(5),
            hexagon: generateRegularPolygon(6),
            heptagon: generateRegularPolygon(7),
            octagon: generateRegularPolygon(8),
            nonagon: generateRegularPolygon(9),
            decagon: generateRegularPolygon(10),
            undecagon: generateRegularPolygon(11),
            dodecagon: generateRegularPolygon(12),
        };

        // --- FUNCIONES PRINCIPALES ---

        function resizeAndScaleVertices() {
            const container = canvas.parentElement;
            const newWidth = container.clientWidth;
            const newHeight = container.clientHeight;

            if (canvas.width === 0 || canvas.height === 0) {
                 vertices.forEach(v => {
                    v.x = (v.x / initialCanvasSize.width) * newWidth;
                    v.y = (v.y / initialCanvasSize.height) * newHeight;
                });
            } else {
                const scaleX = newWidth / canvas.width;
                const scaleY = newHeight / canvas.height;
                vertices.forEach(v => {
                    v.x *= scaleX;
                    v.y *= scaleY;
                });
            }
            
            canvas.width = newWidth;
            canvas.height = newHeight;
            draw();
        }

        function changeShape(shape) {
            currentShape = shape;
            vertices = JSON.parse(JSON.stringify(initialShapes[shape]));
            canvas.width = 0; 
            canvas.height = 0;
            resizeAndScaleVertices();
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (editingAngleIndex === -1) {
                 angleEditor.style.display = 'none';
            }
            drawPolygon();
            drawVertices();
            drawAngles();
        }

        // --- FUNCIONES DE DIBUJO ---

        function drawPolygon() {
            ctx.beginPath();
            ctx.moveTo(vertices[0].x, vertices[0].y);
            for (let i = 1; i < vertices.length; i++) {
                ctx.lineTo(vertices[i].x, vertices[i].y);
            }
            ctx.closePath();
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.fillStyle = 'rgba(34, 211, 238, 0.1)';
            ctx.fill();
        }

        function drawVertices() {
            vertices.forEach(vertex => {
                ctx.beginPath();
                ctx.arc(vertex.x, vertex.y, 8, 0, 2 * Math.PI);
                ctx.fillStyle = '#67e8f9';
                ctx.fill();
            });
        }

        function drawAngles() {
            let totalAngle = 0;
            const n = vertices.length;
            anglePositions = []; // Reiniciar posiciones

            for (let i = 0; i < n; i++) {
                const p1 = vertices[(i + n - 1) % n];
                const p2 = vertices[i];
                const p3 = vertices[(i + 1) % n];

                const angle = getAngle(p1, p2, p3);
                totalAngle += angle;

                const angleRad = getAngleRadians(p1, p2, p3);
                const angleToP1 = Math.atan2(p1.y - p2.y, p1.x - p2.x);
                const angleToP3 = Math.atan2(p3.y - p2.y, p3.x - p2.x);
                let bisectorAngle = isClockwise(vertices) ? angleToP1 + angleRad / 2 : angleToP3 + angleRad / 2;
                
                const textRadius = Math.min(canvas.width, canvas.height) * 0.06;
                const textX = p2.x + textRadius * Math.cos(bisectorAngle);
                const textY = p2.y + textRadius * Math.sin(bisectorAngle);
                anglePositions.push({x: textX, y: textY, radius: 20}); // Guardar posición y área de clic

                // No dibujar el texto si se está editando este ángulo
                if (i === editingAngleIndex) continue;

                ctx.fillStyle = '#f8fafc';
                ctx.font = 'bold 14px Inter';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const angleText = `${Math.round(angle)}°`;
                ctx.fillText(angleText, textX, textY);
            }
            angleSumEl.textContent = `${Math.round(totalAngle)}°`;
        }

        // --- FUNCIONES DE UTILIDAD Y CÁLCULO ---
        
        function isClockwise(points) {
            let sum = 0;
            for (let i = 0; i < points.length; i++) {
                const p1 = points[i];
                const p2 = points[(i + 1) % points.length];
                sum += (p2.x - p1.x) * (p2.y + p1.y);
            }
            return sum > 0;
        }

        function getAngle(p1, p2, p3) {
            return getAngleRadians(p1, p2, p3) * 180 / Math.PI;
        }

        function getAngleRadians(p1, p2, p3) {
             const angle1 = Math.atan2(p1.y - p2.y, p1.x - p2.x);
             const angle2 = Math.atan2(p3.y - p2.y, p3.x - p2.x);
             let angle = angle1 - angle2;
             if (angle < 0) angle += 2 * Math.PI;
             return isClockwise(vertices) ? 2 * Math.PI - angle : angle;
        }

        function getMousePos(evt) {
            const rect = canvas.getBoundingClientRect();
            const clientX = evt.clientX || evt.touches[0].clientX;
            const clientY = evt.clientY || evt.touches[0].clientY;
            return { x: clientX - rect.left, y: clientY - rect.top };
        }
        
        function updateVertexForAngle(angleIndex, newAngleDegrees) {
            const n = vertices.length;
            const p1 = vertices[(angleIndex + n - 1) % n]; // Vértice anterior
            const p2 = vertices[angleIndex]; // Vértice del ángulo
            const p3 = vertices[(angleIndex + 1) % n]; // Vértice a mover
            
            const currentAngle = getAngle(p1, p2, p3);
            const angleDiffRad = (newAngleDegrees - currentAngle) * (Math.PI / 180);

            // Vector del vértice del ángulo al vértice a mover
            const vec = { x: p3.x - p2.x, y: p3.y - p2.y };
            
            // Rotar el vector por la diferencia de ángulo
            const rotationDir = isClockwise(vertices) ? -1 : 1;
            const rotatedVec = {
                x: vec.x * Math.cos(angleDiffRad * rotationDir) - vec.y * Math.sin(angleDiffRad * rotationDir),
                y: vec.x * Math.sin(angleDiffRad * rotationDir) + vec.y * Math.cos(angleDiffRad * rotationDir)
            };

            // Calcular la nueva posición del vértice
            vertices[(angleIndex + 1) % n].x = p2.x + rotatedVec.x;
            vertices[(angleIndex + 1) % n].y = p2.y + rotatedVec.y;
        }

        // --- MANEJADORES DE EVENTOS ---
        function handleMouseDown(e) {
            if (editingAngleIndex !== -1) return;
            e.preventDefault();
            const mousePos = getMousePos(e);
            for (let i = 0; i < vertices.length; i++) {
                const dx = vertices[i].x - mousePos.x;
                const dy = vertices[i].y - mousePos.y;
                if (dx * dx + dy * dy < 15 * 15) {
                    draggingVertex = i;
                    canvas.classList.add('grabbing');
                    return;
                }
            }
        }

        function handleMouseUp(e) {
            e.preventDefault();
            draggingVertex = -1;
            canvas.classList.remove('grabbing');
        }

        function handleMouseMove(e) {
            if (draggingVertex === -1) return;
            e.preventDefault();
            const mousePos = getMousePos(e);
            const margin = 10;
            vertices[draggingVertex].x = Math.max(margin, Math.min(canvas.width - margin, mousePos.x));
            vertices[draggingVertex].y = Math.max(margin, Math.min(canvas.height - margin, mousePos.y));
            draw();
        }
        
        function handleCanvasClick(e) {
            if (draggingVertex !== -1) return;
            const mousePos = getMousePos(e);
            for (let i = 0; i < anglePositions.length; i++) {
                const pos = anglePositions[i];
                const dx = pos.x - mousePos.x;
                const dy = pos.y - mousePos.y;
                if (dx * dx + dy * dy < pos.radius * pos.radius) {
                    editingAngleIndex = i;
                    const currentAngle = getAngle(vertices[(i + vertices.length - 1) % vertices.length], vertices[i], vertices[(i + 1) % vertices.length]);
                    angleEditor.value = Math.round(currentAngle);
                    angleEditor.style.left = `${pos.x}px`;
                    angleEditor.style.top = `${pos.y}px`;
                    angleEditor.style.display = 'block';
                    angleEditor.focus();
                    angleEditor.select();
                    draw(); // Redibujar para ocultar el texto
                    return;
                }
            }
            editingAngleIndex = -1; // Si se hace clic fuera, se cancela la edición
            draw();
        }
        
        function handleAngleEdit() {
            if (editingAngleIndex === -1) return;
            const newAngle = parseFloat(angleEditor.value);
            if (!isNaN(newAngle)) {
                updateVertexForAngle(editingAngleIndex, newAngle);
            }
            editingAngleIndex = -1;
            draw();
        }

        // --- INICIALIZACIÓN ---
        shapeSelector.addEventListener('change', (e) => changeShape(e.target.value));
        canvas.addEventListener('mousedown', handleMouseDown);
        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('mouseup', handleMouseUp);
        canvas.addEventListener('mouseleave', handleMouseUp);
        canvas.addEventListener('click', handleCanvasClick);

        angleEditor.addEventListener('blur', handleAngleEdit);
        angleEditor.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                angleEditor.blur(); // Dispara el evento blur para guardar
            }
        });

        window.addEventListener('resize', resizeAndScaleVertices);
        changeShape(shapeSelector.value);