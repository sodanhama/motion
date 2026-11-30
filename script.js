const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const G = 6.67430e-3;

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

const body1 = new Body(50, 100, 10, 'red', { x: 0.1, y: 0 }, { x: 0, y: 0}, 100);
const body2 = new Body(100, 50, 10, 'blue', { x: 0.01, y: 0 }, { x: 0, y: 0}, 1000);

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
        ctx.arc(Body.bodies[i].x, Body.bodies[i].y, Body.bodies[i].radius, 0, Math.PI * 2);
        ctx.fillStyle = Body.bodies[i].color;
        ctx.fill();
        ctx.closePath();
    }
}

msPrev = window.performance.now();

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    msNow = window.performance.now();
    updateBodies(10);
    drawBodies();
    msPrev = msNow;
    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);