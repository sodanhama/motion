const canvas = document.getElementById('canvas');
const overlay = document.getElementById('overlay');
const overlayCtx = overlay.getContext('2d');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

overlay.width = window.innerWidth;
overlay.height = window.innerHeight;
let focused = null;

ctx.translate(canvas.width / 2, canvas.height / 2);
ctx.scale(1, -1);

const G = 6.67430e-11;
const pixelScale = 1000;

let simulationTimeStep = 0;

const control = document.getElementById('control');
const controlButton = document.getElementById('controlButton');

const xInput = document.getElementById('x');
const yInput = document.getElementById('y');
const radiusInput = document.getElementById('radius');
const colorInput = document.getElementById('color');
const massInput = document.getElementById('mass');
const timeStepInput = document.getElementById('timeStep');
const pixelScaleInput = document.getElementById('pixelScale');

xInput.max = canvas.width / 2;
yInput.max = canvas.height / 2;
xInput.min = -canvas.width / 2;
yInput.min = -canvas.height / 2;

const bodyList = document.getElementById('bodyList');

const addBodyButton = document.getElementById('addBodyButton');

controlButton.addEventListener('click', () => {
   simulationTimeStep = 100;
   control.style.setProperty('display', 'none');
   canvas.style.setProperty('display', 'block');
});


class Vector {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.magnitude = Math.sqrt(x * x + y * y);
    }

    add(vector) {
        return new Vector(this.x + vector.x, this.y + vector.y);
    }

    subtract(vector) {
        return new Vector(this.x - vector.x, this.y - vector.y);
    }

    multiply(scalar) {
        return new Vector(this.x * scalar, this.y * scalar);
    }

    divide(scalar) {
        return new Vector(this.x / scalar, this.y / scalar);
    }

    cross(vector) {
        return this.x * vector.y - this.y * vector.x;
    }

    dot(vector) {
        return this.x * vector.x + this.y * vector.y;
    }
}

class Body {
    static bodies = [];

    constructor(x, y, radius, color, velocity, acceleration, mass) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.velocity = velocity;
        this.acceleration = acceleration;
        this.mass = mass;
        Body.bodies.push(this);
    }

    calculateGravitationalForce(otherBody) {
        const distance = Math.sqrt((otherBody.x - this.x) ** 2 + (otherBody.y - this.y) ** 2);
        if (distance === 0) return { x: 0, y: 0 };
        const forceMagnitude = (G * this.mass * otherBody.mass) / (distance * distance);
        const dx = otherBody.x - this.x;
        const dy = otherBody.y - this.y;
        const forceDirection = { x: dx / distance, y: dy / distance };
        return {
            x: forceMagnitude * forceDirection.x,
            y: forceMagnitude * forceDirection.y
        };
    }

    calculateNetForce() {
        let netForce = { x: 0, y: 0 };
        for (let i = 0; i < Body.bodies.length; i++) {
            if (Body.bodies[i] !== this) {
                const force = this.calculateGravitationalForce(Body.bodies[i]);
                netForce.x += force.x;
                netForce.y += force.y;
            }
        }
        return netForce;
    }

    collideWith(otherBody) {
        const dx = otherBody.x - this.x;
        const dy = otherBody.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance === 0) return;

        const nx = dx / distance;
        const ny = dy / distance;

        const minDistance = this.radius + otherBody.radius;
        const overlap = minDistance - distance;

        if (overlap > 0) {
            const totalMass = this.mass + otherBody.mass;
            const shareA = otherBody.mass / totalMass;
            const shareB = this.mass / totalMass;

            this.x -= nx * overlap * shareA;
            this.y -= ny * overlap * shareA;
            otherBody.x += nx * overlap * shareB;
            otherBody.y += ny * overlap * shareB;
        }

        const u1 = this.velocity;
        const u2 = otherBody.velocity;

        const u1n = u1.x * nx + u1.y * ny;
        const u2n = u2.x * nx + u2.y * ny;

        const relativeVelocity = u1n - u2n;
        if (relativeVelocity <= 0) return;

        const m1 = this.mass;
        const m2 = otherBody.mass;
        
        const v1n = (u1n * (m1 - m2) + 2 * m2 * u2n) / (m1 + m2);
        const v2n = (u2n * (m2 - m1) + 2 * m1 * u1n) / (m1 + m2);

        const deltaV1n = v1n - u1n;
        const deltaV2n = v2n - u2n;

        this.velocity = {
            x: u1.x + deltaV1n * nx,
            y: u1.y + deltaV1n * ny
        };

        otherBody.velocity = {
            x: u2.x + deltaV2n * nx,
            y: u2.y + deltaV2n * ny
        };
    }
}

addBodyButton.addEventListener('click', () => {
    const x = document.getElementById('x').value * pixelScale;
    const y = document.getElementById('y').value * pixelScale;
    const radius = document.getElementById('radius').value * pixelScale;
    const color = document.getElementById('color').value;
    const velocity = { 
        x: parseFloat(document.getElementById('velocityX').value),
        y: parseFloat(document.getElementById('velocityY').value)
    };
    const acceleration = { x: parseFloat(document.getElementById('accelerationX').value), y: parseFloat(document.getElementById('accelerationY').value) };
    const mass = document.getElementById('mass').value * 10e15;

    new Body(x, y, radius, color, velocity, acceleration, mass);

    bodyList.innerHTML += `<li style="color: ${color};">Body at (${x / pixelScale}, ${y / pixelScale}) with radius ${radius / pixelScale}</li>`;
});

xInput.addEventListener('input', () => {
    if (xInput.value < xInput.min || xInput.value > xInput.max) {
        addBodyButton.disabled = true;
    }
    else {
        addBodyButton.disabled = false;
    }
});

yInput.addEventListener('input', () => {
    if (yInput.value < yInput.min || yInput.value > yInput.max) {
        addBodyButton.disabled = true;
    }
    else {
        addBodyButton.disabled = false;
    }
});

timeStepInput.addEventListener('change', () => {
    simulationTimeStep = parseFloat(timeStepInput.value);
});

pixelScaleInput.addEventListener('change', () => {
    const newPixelScale = parseFloat(pixelScaleInput.value);
    if (newPixelScale > 0) {
        const scaleRatio = newPixelScale / pixelScale;
        Body.bodies.forEach((body) => {
            body.x *= scaleRatio;
            body.y *= scaleRatio;
            body.radius *= scaleRatio;
        });
        pixelScale = newPixelScale;
    }
});

function updateBodies(timeStep) {
    const halfStep = timeStep / 2;

    const accelerations = Body.bodies.map((body) => {
        const netForce = body.calculateNetForce();
        return { x: netForce.x / body.mass, y: netForce.y / body.mass };
    });

    Body.bodies.forEach((body, i) => {
        const acceleration = accelerations[i];

        body.x += body.velocity.x * timeStep + 0.5 * acceleration.x * timeStep * timeStep;
        body.y += body.velocity.y * timeStep + 0.5 * acceleration.y * timeStep * timeStep;

        body.velocity.x += acceleration.x * halfStep;
        body.velocity.y += acceleration.y * halfStep;

        body.acceleration = acceleration;
    });

    for (let i = 0; i < Body.bodies.length; i++) {
        for (let j = i + 1; j < Body.bodies.length; j++) {
            const bodyA = Body.bodies[i];
            const bodyB = Body.bodies[j];
            const dx = bodyB.x - bodyA.x;
            const dy = bodyB.y - bodyA.y;
            const distance = Math.sqrt(dx ** 2 + dy ** 2);
            if (distance < bodyA.radius + bodyB.radius) {
                bodyA.collideWith(bodyB);
            }
        }
    }

    const nextAccelerations = Body.bodies.map((body) => {
        const netForce = body.calculateNetForce();
        return { x: netForce.x / body.mass, y: netForce.y / body.mass };
    });
    
    Body.bodies.forEach((body, i) => {
        const nextAcceleration = nextAccelerations[i];
        
        body.velocity.x += nextAcceleration.x * halfStep;
        body.velocity.y += nextAcceleration.y * halfStep;
        
        body.acceleration = nextAcceleration;
    });
}

function drawBodies() {
    for (let i = 0; i < Body.bodies.length; i++) {
        ctx.beginPath();
        ctx.arc(Body.bodies[i].x / pixelScale, Body.bodies[i].y / pixelScale, Body.bodies[i].radius / pixelScale, 0, Math.PI * 2);
        ctx.fillStyle = Body.bodies[i].color;
        ctx.fill();
        ctx.closePath();
    }
}

function animate() {
    ctx.clearRect(-canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
    updateBodies(simulationTimeStep);
    drawBodies();
    if (focused) {
        focusOverlay(focused);
    }
    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) - canvas.width / 2;
    const y = -((event.clientY - rect.top) - canvas.height / 2);    
    for (let i = 0; i < Body.bodies.length; i++) {
        const body = Body.bodies[i];
        const bodyX = body.x / pixelScale;
        const bodyY = body.y / pixelScale;
        const distance = Math.sqrt((x - bodyX) ** 2 + (y - bodyY) ** 2);
        
        if (distance <= body.radius / pixelScale) {
            focused = body;
            focusOverlay(body);
            break;
        }
    }
})

function focusOverlay(body) {
    overlayCtx.clearRect(0, 0, overlay.width, overlay.height);
    overlayCtx.font = '20px Arial';
    overlayCtx.fillStyle = body.color;
    overlayCtx.fillText(`Mass: ${body.mass.toExponential(2)} kg; Radius: ${body.radius.toExponential(2)} m`, canvas.width / 32, canvas.height / 18);
    overlayCtx.fillText(`Velocity: (${body.velocity.x.toExponential(2)}, ${body.velocity.y.toExponential(2)}) m/s; Acceleration: (${body.acceleration.x.toExponential(2)}, ${body.acceleration.y.toExponential(2)}) m/s²;`, canvas.width / 32, canvas.height / 18 + 30);
    overlayCtx.fillText(`Position: (${body.x.toExponential(2)}, ${body.y.toExponential(2)}) m`, canvas.width / 32, canvas.height / 18 + 60);
}