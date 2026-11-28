const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

class Body {
    static bodies = [];

    constructor(x, y, radius, color, velocity, acceleration,mass) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.velocity = velocity;
        this.acceleration = acceleration;
        this.mass = mass;
        Body.bodies.push(this);
    }

    nextFrame(timeStep) {
        this.velocity.x += this.acceleration.x * timeStep;
        this.velocity.y += this.acceleration.y * timeStep;
        this.x += this.velocity.x * timeStep;
        this.y += this.velocity.y * timeStep;
    }
}

const body1 = new Body(100, 100, 20, 'red', { x: 2, y: 1 }, { x: 0, y: 0.1 }, 5);

function updateBodies(timeStep) {
    for (let i = 0; i < Body.bodies.length; i++) {
        Body.bodies[i].nextFrame(timeStep);
    }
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

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    updateBodies(1);
    drawBodies();
    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);