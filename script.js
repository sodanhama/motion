const canvas = document.getElementById('canvas');
const overlay = document.getElementById('overlay');
const overlayCtx = overlay.getContext('2d');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

overlay.width = window.innerWidth;
overlay.height = window.innerHeight;
let focused = null;

overlayCtx.translate(overlay.width / 2, overlay.height / 2);

ctx.translate(canvas.width / 2, canvas.height / 2);
ctx.scale(1, -1);

const G = 6.67430e-11;
const pixelScale = 1000;

let simulationTimeStep = 100;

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
        let u1 = { x: this.velocity.x, y: this.velocity.y };
        let u2 = { x: otherBody.velocity.x, y: otherBody.velocity.y };

        const m1 = this.mass;
        const m2 = otherBody.mass;

        this.velocity = {
            x: (u1.x * (m1 - m2) + 2 * m2 * u2.x) / (m1 + m2),
            y: (u1.y * (m1 - m2) + 2 * m2 * u2.y) / (m1 + m2)
        };

        otherBody.velocity = {
            x: (u2.x * (m2 - m1) + 2 * m1 * u1.x) / (m1 + m2),
            y: (u2.y * (m2 - m1) + 2 * m1 * u1.y) / (m1 + m2)
        };
    }
}

const body1 = new Body(-100000, 0, 10000, 'red', { x: 0, y: 0 }, { x: 0, y: 0}, 5e16);
const body2 = new Body(0, 7000, 10000, 'blue', { x: 0, y: 0 }, { x: 0, y: 0}, 5e16);

function updateBodies(timeStep) {
    const halfStep = timeStep / 2;

    const accelerations = Body.bodies.map((body) => {
        const netForce = body.calculateNetForce();
        return { x: netForce.x / body.mass, y: netForce.y / body.mass };
    });

    const collisions = [];

    for (let i = 0; i < Body.bodies.length; i++) {
        for (let j = i + 1; j < Body.bodies.length; j++) {
            const bodyA = Body.bodies[i];
            const bodyB = Body.bodies[j];
            const distance = Math.sqrt((bodyB.x - bodyA.x) ** 2 + (bodyB.y - bodyA.y) ** 2);
            if (distance < bodyA.radius + bodyB.radius) {
                collisions.push([bodyA, bodyB]);
            }
        }
    }

    collisions.forEach(([bodyA, bodyB]) => {
        bodyA.collideWith(bodyB);
    });

    Body.bodies.forEach((body, i) => {
        const acceleration = accelerations[i];

        body.x += body.velocity.x * timeStep + 0.5 * acceleration.x * timeStep * timeStep;
        body.y += body.velocity.y * timeStep + 0.5 * acceleration.y * timeStep * timeStep;

        body.velocity.x += acceleration.x * halfStep;
        body.velocity.y += acceleration.y * halfStep;

        body.acceleration = acceleration;
    });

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
    overlayCtx.clearRect(-canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
    overlayCtx.font = '20px Arial';
    overlayCtx.fillStyle = 'white';
    overlayCtx.fillText(`1 pixel = 1000m`, -canvas.width / 2 + 20, -canvas.height / 2 + 40);
}