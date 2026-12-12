let board = document.getElementById("board"); 
let rotateButton = document.getElementById("rotate-button"); 
let statusText = document.getElementById("status"); 
let shapes = []; 
let selectedShape = null; 
let topLayer = 1; 
let wallShape = null; 
const TOLERANCE = 35;

class Shape { 
    
    
    
    constructor(className, targetLeft, targetTop, startLeft, startTop, startAngle, period) {
        this.element = document.createElement("div"); 
        this.element.className = "shape " + className; 
        this.element.style.left = startLeft + "px"; 
        this.element.style.top = startTop + "px"; 
        this.targetLeft = targetLeft; 
        this.targetTop = targetTop; 
        this.angle = startAngle; 
        this.period = period; 
        this.element.style.transform = "rotate(" + this.angle + "deg)"; 
        this.element.style.zIndex = 1;
        board.appendChild(this.element); 
    }

    enableDrag() { 
        let shape = this; 
        let dragging = false; 
        let shiftX = 0; 
        let shiftY = 0; 

        this.element.addEventListener("pointerdown", function (event) { 
            selectShape(shape); 
            resetDone(); 
            let boardRect = board.getBoundingClientRect(); 
            shiftX = event.clientX - boardRect.left - board.clientLeft - shape.element.offsetLeft; 
            shiftY = event.clientY - boardRect.top - board.clientTop - shape.element.offsetTop;
            dragging = true; 
        });

        document.addEventListener("pointermove", function (event) { 
            if (!dragging) {
                return; 
            }
            let boardRect = board.getBoundingClientRect(); 
            shape.element.style.left = (event.clientX - boardRect.left - board.clientLeft - shiftX) + "px";
            shape.element.style.top = (event.clientY - boardRect.top - board.clientTop - shiftY) + "px";
        });

        document.addEventListener("pointerup", function () { 
            if (dragging) {
                dragging = false; 
                checkAssembly(); 
            }
        });
    }

    rotate() { 
        this.angle = (this.angle + 90) % 360; 
        this.element.style.transform = "rotate(" + this.angle + "deg)";
    }

    isInPlace() { 
        let dx = Math.abs((this.element.offsetLeft - wallShape.element.offsetLeft) - this.targetLeft); 
        let dy = Math.abs((this.element.offsetTop - wallShape.element.offsetTop) - this.targetTop); 
        let angleOk = this.angle % this.period === 0; 
        return dx <= TOLERANCE && dy <= TOLERANCE && angleOk; 
    }
}

function selectShape(shape) { 
    for (let i = 0; i < shapes.length; i++) {
        shapes[i].element.classList.remove("selected"); 
    }
    shape.element.classList.add("selected"); 
    topLayer = topLayer + 1; 
    shape.element.style.zIndex = topLayer; 
    wallShape.element.style.zIndex = 0; 
    selectedShape = shape;
}

function resetDone() { 
    board.classList.remove("done"); 
    statusText.classList.remove("success"); 
    statusText.textContent = "Соберите домик"; 
}

function checkAssembly() { 
    let allDone = true; 
    for (let i = 0; i < shapes.length; i++) {
        if (!shapes[i].isInPlace()) {
            allDone = false; 
        }
    }
    if (allDone) {
        board.classList.remove("done"); 
        void board.offsetWidth; 
        board.classList.add("done"); 
        statusText.classList.add("success"); 
        statusText.textContent = "Домик собран!";
    }
}


shapes.push(new Shape("roof", -20, -80, 30, 30, 180, 360)); 
wallShape = new Shape("body-wall", 0, 0, 30, 230, 90, 90); 
wallShape.element.style.zIndex = 0; 
shapes.push(wallShape);
shapes.push(new Shape("window", 20, 25, 230, 250, 270, 90)); 
shapes.push(new Shape("door", 90, 70, 260, 60, 90, 180)); 

for (let i = 0; i < shapes.length; i++) {
    shapes[i].enableDrag(); 
}

rotateButton.addEventListener("click", function () { 
    if (selectedShape === null) {
        return; 
    }
    resetDone(); 
    selectedShape.rotate(); 
    checkAssembly(); 
});