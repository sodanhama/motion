const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const G = 6.67430e-1
const meter = canvas.width / 1000;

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
        const minDistance = this.radius + otherBody.radius;
        const r = Math.max(distance, minDistance);
        const forceMagnitude = (G * this.mass * otherBody.mass) / (r * r);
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
}

const body1 = new Body(10, 50, 10, 'red', { x: 0.3, y: 0 }, { x: 0, y: 0}, 10);
const body2 = new Body(100, 100, 10, 'blue', { x: 0, y: 0 }, { x: 0, y: 0}, 10);

function updateBodies(timeStep) {
    const accelerations = Body.bodies.map((body) => {
        const netForce = body.calculateNetForce();
        return { x: netForce.x / body.mass, y: netForce.y / body.mass };
    });

    Body.bodies.forEach((body, i) => {
        body.acceleration = accelerations[i];
        body.velocity.x += body.acceleration.x * timeStep;
        body.velocity.y += body.acceleration.y * timeStep;
        body.x += body.velocity.x * timeStep;
        body.y += body.velocity.y * timeStep;
    });
}

function drawBodies() {
    for (let i = 0; i < Body.bodies.length; i++) {
        ctx.beginPath();
        ctx.arc(Body.bodies[i].x, Body.bodies[i].y, Body.bodies[i].radius, 0, Math.PI * 2);
        ctx.fillStyle = Body.bodies[i].color;
        ctx.fill();
        ctx.closePath();
    }
}

let frames = 0;
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    updateBodies(1);
    drawBodies();
    requestAnimationFrame(animate);
    frames++;
}

setInterval(() => {
    console.log(`Frames: ${frames}`);
    frames = 0;
}, 1000);

requestAnimationFrame(animate);