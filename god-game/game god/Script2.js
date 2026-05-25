// JavaScript source code
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Ultimate God Simulator</title>

<style>
body{
    margin:0;
    overflow:hidden;
    font-family:Arial;
    background:black;
}

#ui{
    position:absolute;
    top:10px;
    left:10px;
    z-index:100;
    width:320px;
    max-height:95vh;
    overflow:auto;
    background:rgba(0,0,0,.7);
    color:white;
    padding:12px;
    border-radius:10px;
}

button{
    margin:4px;
    padding:8px;
    border:none;
    border-radius:6px;
    cursor:pointer;
}

h2,h3{
    margin:6px 0;
}
</style>
</head>
<body>

<div id="ui">

<h2>🌎 ULTIMATE GOD SIMULATOR</h2>

<h3>Spawn</h3>
<button onclick="spawnHuman()">Human</button>
<button onclick="spawnArmy()">Army</button>
<button onclick="spawnCar()">Car</button>
<button onclick="spawnPlane()">Plane</button>
<button onclick="spawnRocket()">Rocket</button>
<button onclick="spawnKingdom()">Kingdom</button>

<h3>God Powers</h3>
<button onclick="meteorMode=true">Meteor</button>
<button onclick="lightningMode=true">Lightning</button>
<button onclick="nuke()">Nuke</button>
<button onclick="toggleWeather()">Weather</button>
<button onclick="toggleNight()">Day/Night</button>

<h3>World</h3>
<button onclick="saveWorld()">Save</button>
<button onclick="loadWorld()">Load</button>

<div id="stats"></div>

</div>

<script type="module">

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.161/examples/jsm/controls/OrbitControls.js';

//////////////////////////////////////////////////////
// ENGINE
//////////////////////////////////////////////////////

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
75,
window.innerWidth/window.innerHeight,
0.1,
20000
);

camera.position.set(0,80,140);

const renderer = new THREE.WebGLRenderer({
antialias:true
});

renderer.setSize(window.innerWidth,window.innerHeight);
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera,renderer.domElement);

//////////////////////////////////////////////////////
// LIGHTING
//////////////////////////////////////////////////////

const sun = new THREE.DirectionalLight(0xffffff,2);

sun.position.set(100,200,100);
sun.castShadow = true;

scene.add(sun);

const ambient = new THREE.AmbientLight(0xffffff,.5);
scene.add(ambient);

//////////////////////////////////////////////////////
// PROCEDURAL EARTH
//////////////////////////////////////////////////////

const worldSize = 4000;
const tileSize = 200;

const terrainTiles = [];

function noise(x,z){
    return (
        Math.sin(x*.01)*20 +
        Math.cos(z*.01)*20 +
        Math.sin((x+z)*.02)*10
    );
}

function createTerrainTile(x,z){

    const geo = new THREE.PlaneGeometry(
        tileSize,
        tileSize,
        30,
        30
    );

    const pos = geo.attributes.position;

    for(let i=0;i<pos.count;i++){

        const vx = pos.getX(i);
        const vz = pos.getY(i);

        const h = noise(vx+x,vz+z);

        pos.setZ(i,h);
    }

    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
        color:0x228822
    });

    const mesh = new THREE.Mesh(geo,mat);

    mesh.rotation.x = -Math.PI/2;
    mesh.position.set(x,0,z);

    mesh.receiveShadow = true;

    scene.add(mesh);

    terrainTiles.push(mesh);
}

for(let x=-worldSize;x<worldSize;x+=tileSize){
    for(let z=-worldSize;z<worldSize;z+=tileSize){
        createTerrainTile(x,z);
    }
}

//////////////////////////////////////////////////////
// ARRAYS
//////////////////////////////////////////////////////

const humans = [];
const cars = [];
const planes = [];
const rockets = [];
const bullets = [];
const kingdoms = [];
const rainDrops = [];

//////////////////////////////////////////////////////
// HUMAN AI
//////////////////////////////////////////////////////

function createStickman(x,z,team="neutral"){

    const g = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({
        color:
        team==="red" ? 0xff4444 :
        team==="blue" ? 0x4444ff :
        0xffffff
    });

    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(.4,.4,3),
        mat
    );

    body.position.y = 3;

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(.8),
        mat
    );

    head.position.y = 5;

    g.add(body);
    g.add(head);

    g.position.set(x,0,z);

    scene.add(g);

    return {
        mesh:g,
        vx:(Math.random()-.5)*.5,
        vz:(Math.random()-.5)*.5,
        health:100,
        hunger:0,
        age:0,
        iq:Math.random()*100,
        team,
        evolution:1,
        money:100,
        weapon:"gun"
    };
}

function spawnHuman(){

    humans.push(
        createStickman(
            (Math.random()-.5)*1000,
            (Math.random()-.5)*1000
        )
    );
}

function spawnArmy(){

    for(let i=0;i<30;i++){

        humans.push(
            createStickman(
                (Math.random()-.5)*500,
                (Math.random()-.5)*500,
                i<15 ? "red":"blue"
            )
        );
    }
}

//////////////////////////////////////////////////////
// KINGDOMS
//////////////////////////////////////////////////////

function spawnKingdom(){

    const kingdom = {
        x:(Math.random()-.5)*2000,
        z:(Math.random()-.5)*2000,
        wealth:1000,
        population:0
    };

    kingdoms.push(kingdom);

    for(let i=0;i<20;i++){

        humans.push(
            createStickman(
                kingdom.x+Math.random()*50,
                kingdom.z+Math.random()*50
            )
        );
    }
}

//////////////////////////////////////////////////////
// CARS
//////////////////////////////////////////////////////

function spawnCar(){

    const car = new THREE.Mesh(
        new THREE.BoxGeometry(6,2,3),
        new THREE.MeshStandardMaterial({
            color:0xff0000
        })
    );

    car.position.set(
        (Math.random()-.5)*1000,
        2,
        (Math.random()-.5)*1000
    );

    scene.add(car);

    cars.push({
        mesh:car,
        speed:1+Math.random()*2
    });
}

//////////////////////////////////////////////////////
// PLANES
//////////////////////////////////////////////////////

function spawnPlane(){

    const plane = new THREE.Mesh(
        new THREE.BoxGeometry(12,2,12),
        new THREE.MeshStandardMaterial({
            color:0xffffff
        })
    );

    plane.position.set(
        (Math.random()-.5)*1000,
        100,
        (Math.random()-.5)*1000
    );

    scene.add(plane);

    planes.push({
        mesh:plane,
        speed:4
    });
}

//////////////////////////////////////////////////////
// SPACE TRAVEL
//////////////////////////////////////////////////////

function spawnRocket(){

    const rocket = new THREE.Mesh(
        new THREE.CylinderGeometry(1,1,10),
        new THREE.MeshStandardMaterial({
            color:0xaaaaaa
        })
    );

    rocket.position.set(0,5,0);

    scene.add(rocket);

    rockets.push({
        mesh:rocket,
        speed:2
    });
}

//////////////////////////////////////////////////////
// COMBAT
//////////////////////////////////////////////////////

function shoot(a,b){

    const bullet = new THREE.Mesh(
        new THREE.SphereGeometry(.2),
        new THREE.MeshBasicMaterial({
            color:0xffff00
        })
    );

    bullet.position.copy(a.mesh.position);

    scene.add(bullet);

    bullets.push({
        mesh:bullet,
        target:b
    });
}

//////////////////////////////////////////////////////
// GOD POWERS
//////////////////////////////////////////////////////

let meteorMode = false;
let lightningMode = false;

window.addEventListener("click",e=>{

    const mouse = new THREE.Vector2(
        (e.clientX/window.innerWidth)*2-1,
        -(e.clientY/window.innerHeight)*2+1
    );

    const ray = new THREE.Raycaster();

    ray.setFromCamera(mouse,camera);

    const hits = ray.intersectObjects(terrainTiles);

    if(hits.length){

        const p = hits[0].point;

        if(meteorMode){

            const meteor = new THREE.Mesh(
                new THREE.SphereGeometry(10),
                new THREE.MeshStandardMaterial({
                    color:0xff5500,
                    emissive:0xff2200
                })
            );

            meteor.position.set(p.x,200,p.z);

            scene.add(meteor);

            meteors.push(meteor);

            meteorMode = false;
        }

        if(lightningMode){

            const bolt = new THREE.Mesh(
                new THREE.CylinderGeometry(.5,.5,100),
                new THREE.MeshBasicMaterial({
                    color:0xffff00
                })
            );

            bolt.position.set(p.x,50,p.z);

            scene.add(bolt);

            setTimeout(()=>{
                scene.remove(bolt);
            },300);

            lightningMode = false;
        }
    }
});

const meteors = [];

function nuke(){

    humans.forEach(h=>{

        h.health = 0;

        h.mesh.position.y += 50;
    });
}

//////////////////////////////////////////////////////
// WEATHER
//////////////////////////////////////////////////////

let raining = false;

function toggleWeather(){

    raining = !raining;

    if(raining){

        for(let i=0;i<1000;i++){

            const rain = new THREE.Mesh(
                new THREE.BoxGeometry(.1,2,.1),
                new THREE.MeshBasicMaterial({
                    color:0x66aaff
                })
            );

            rain.position.set(
                (Math.random()-.5)*4000,
                Math.random()*300,
                (Math.random()-.5)*4000
            );

            scene.add(rain);

            rainDrops.push(rain);
        }
    }
}

//////////////////////////////////////////////////////
// DAY NIGHT
//////////////////////////////////////////////////////

let night = false;

function toggleNight(){

    night = !night;

    if(night){
        scene.background = new THREE.Color(0x000011);
        ambient.intensity = .1;
    }else{
        scene.background = new THREE.Color(0x87ceeb);
        ambient.intensity = .5;
    }
}

//////////////////////////////////////////////////////
// SAVE / LOAD
//////////////////////////////////////////////////////

function saveWorld(){

    const save = {

        humans: humans.map(h=>({
            x:h.mesh.position.x,
            z:h.mesh.position.z,
            team:h.team,
            evolution:h.evolution
        }))
    };

    localStorage.setItem(
        "godworld",
        JSON.stringify(save)
    );
}

function loadWorld(){

    const data = JSON.parse(
        localStorage.getItem("godworld")
    );

    if(!data) return;

    humans.forEach(h=>{
        scene.remove(h.mesh);
    });

    humans.length = 0;

    data.humans.forEach(h=>{

        const human = createStickman(
            h.x,
            h.z,
            h.team
        );

        human.evolution = h.evolution;

        humans.push(human);
    });
}

//////////////////////////////////////////////////////
// EVOLUTION
//////////////////////////////////////////////////////

function evolve(h){

    h.evolution += .001;

    if(h.evolution > 2){

        h.mesh.scale.set(1.2,1.2,1.2);
    }

    if(h.evolution > 4){

        h.mesh.children[0].material.color.set(0x00ff00);
    }
}

//////////////////////////////////////////////////////
// SMART CIVILIZATION AI
//////////////////////////////////////////////////////

function updateHumans(){

    humans.forEach(h=>{

        h.mesh.position.x += h.vx;
        h.mesh.position.z += h.vz;

        h.hunger += .01;
        h.age += .001;

        evolve(h);

        if(Math.random()<.01){

            h.vx = (Math.random()-.5);
            h.vz = (Math.random()-.5);
        }

        humans.forEach(other=>{

            if(h===other) return;

            const dx =
            other.mesh.position.x -
            h.mesh.position.x;

            const dz =
            other.mesh.position.z -
            h.mesh.position.z;

            const dist = Math.sqrt(dx*dx+dz*dz);

            if(
                dist < 40 &&
                h.team !== other.team
            ){
                shoot(h,other);
            }
        });
    });
}

//////////////////////////////////////////////////////
// BULLETS
//////////////////////////////////////////////////////

function updateBullets(){

    bullets.forEach((b,i)=>{

        const dx =
        b.target.mesh.position.x -
        b.mesh.position.x;

        const dz =
        b.target.mesh.position.z -
        b.mesh.position.z;

        b.mesh.position.x += dx*.1;
        b.mesh.position.z += dz*.1;

        if(Math.abs(dx)<1 && Math.abs(dz)<1){

            b.target.health -= 20;

            scene.remove(b.mesh);

            bullets.splice(i,1);

            if(b.target.health <= 0){

                scene.remove(b.target.mesh);

                humans.splice(
                    humans.indexOf(b.target),
                    1
                );
            }
        }
    });
}

//////////////////////////////////////////////////////
// VEHICLES
//////////////////////////////////////////////////////

function updateCars(){

    cars.forEach(c=>{
        c.mesh.position.x += c.speed;
    });
}

function updatePlanes(){

    planes.forEach(p=>{

        p.mesh.position.x += p.speed;
        p.mesh.position.y += Math.sin(Date.now()*.001);
    });
}

function updateRockets(){

    rockets.forEach(r=>{

        r.mesh.position.y += r.speed;

        if(r.mesh.position.y > 1000){

            r.mesh.position.y = 0;
        }
    });
}

//////////////////////////////////////////////////////
// WEATHER UPDATE
//////////////////////////////////////////////////////

function updateRain(){

    rainDrops.forEach(r=>{

        r.position.y -= 4;

        if(r.position.y < 0){
            r.position.y = 300;
        }
    });
}

//////////////////////////////////////////////////////
// METEORS
//////////////////////////////////////////////////////

function updateMeteors(){

    meteors.forEach((m,i)=>{

        m.position.y -= 3;

        if(m.position.y < 0){

            humans.forEach(h=>{

                const dx =
                h.mesh.position.x - m.position.x;

                const dz =
                h.mesh.position.z - m.position.z;

                const d = Math.sqrt(dx*dx+dz*dz);

                if(d < 100){

                    h.health = 0;
                }
            });

            scene.remove(m);

            meteors.splice(i,1);
        }
    });
}

//////////////////////////////////////////////////////
// STATS
//////////////////////////////////////////////////////

function updateStats(){

    document.getElementById("stats").innerHTML = `
    Humans: ${humans.length}<br>
    Cars: ${cars.length}<br>
    Planes: ${planes.length}<br>
    Rockets: ${rockets.length}<br>
    Kingdoms: ${kingdoms.length}<br>
    Rain: ${raining}
    `;
}

//////////////////////////////////////////////////////
// START WORLD
//////////////////////////////////////////////////////

for(let i=0;i<100;i++){
    spawnHuman();
}

spawnKingdom();

for(let i=0;i<20;i++){
    spawnCar();
}

for(let i=0;i<5;i++){
    spawnPlane();
}

//////////////////////////////////////////////////////
// LOOP
//////////////////////////////////////////////////////

function animate(){

    requestAnimationFrame(animate);

    updateHumans();
    updateBullets();
    updateCars();
    updatePlanes();
    updateRockets();
    updateRain();
    updateMeteors();
    updateStats();

    renderer.render(scene,camera);
}

animate();

//////////////////////////////////////////////////////

window.addEventListener("resize",()=>{

    camera.aspect =
    window.innerWidth/window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

//////////////////////////////////////////////////////

window.spawnHuman = spawnHuman;
window.spawnArmy = spawnArmy;
window.spawnCar = spawnCar;
window.spawnPlane = spawnPlane;
window.spawnRocket = spawnRocket;
window.spawnKingdom = spawnKingdom;
window.toggleWeather = toggleWeather;
window.toggleNight = toggleNight;
window.saveWorld = saveWorld;
window.loadWorld = loadWorld;
window.nuke = nuke;

</script>
</body>
</html>