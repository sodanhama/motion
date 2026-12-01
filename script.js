const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const G = 6.67430e-11;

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

const body1 = new Body(canvas.width / 2, canvas.height / 2, 10, 'red', { x: 0.1, y: 0 }, { x: 0, y: 0}, 5e12);
const body2 = new Body(canvas.width / 2, canvas.height / 2 + 100, 10, 'blue', { x: 0.01, y: 0 }, { x: 0, y: 0}, 5e10);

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
    updateBodies(1);
    drawBodies();
    msPrev = msNow;
    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);