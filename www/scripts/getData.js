// JavaScript-Code zum Abrufen der Liste von Buttons vom Server
// HTTP-Anfrage an den Server senden

import { selectGraph } from './DiagramSelection.js'

var buttonContainer = document.getElementById("button-container");

var gdata = '';
window.gdata = gdata;
export { gdata };

var selectedDevice = "";

function selectDiagram() {
    fetch('DiagramSelektion.html')
    .then(response => response.text())
    .then(html => {
        document.body.innerHTML = "";
        selectGraph()
    });
}

var select_Diagram = document.getElementById("diagram_select");
select_Diagram.addEventListener("click", selectDiagram);

function main(){
    setInterval(getTable, 1000);
}

function getTable() {
    const Server = 'http://192.168.2.5:8080/sendDevInfo';
    console.log('fetching data from: ', Server)
    fetch(Server)
        .then(response => response.json())
        .then(data => {
            gdata = data;
            createTable();
            createDeviceList();
        })
        .catch(error => {
            console.error('Fetch error:', error);
        });
}

function createDeviceList(){
    buttonContainer.innerHTML = "";
    const keys = Object.keys(gdata);
    keys.forEach(key => {
        const button = document.createElement("button");
        button.classList.add('button');
        button.textContent = key;
        button.id = key;
        button.classList.add('hover-effect');
        button.classList.add('active-effect');
        if (gdata[key]['stat']['Active'] === 'False') {
            button.style.backgroundColor = 'red';
        }
        button.addEventListener("click", function() {
            sendName(this.id);
        });
        buttonContainer.appendChild(button);
    });
}

let auswahl = "Diagramm auswählen";

function createDropDown(){
    const dropList = [];
    const selectDiagram = document.getElementById("selectDiagram");
    selectDiagram.innerHTML = "";
    const keys = Object.keys(gdata);
    const dias = cfg['diagrams']['diagrams'];
    keys.forEach(key => {
        const hpc = key.substring(0, key.length - 12);
        cfg['diagrams'][hpc].forEach(function(item) {
            dropList.push(key + '_' + item[0]);
            const option = document.createElement("option");
            option.text = key + '_' + item[0];
            option.value = key + '_' + item[0];
            if (key + '_' + item[0] === auswahl) {
                option.selected = true;
            }
            selectDiagram.add(option);
        });
    });
    selectDiagram.addEventListener("change", function() {
        auswahl = this.value;
        console.log("Die ausgewählte Option ist: " + auswahl);
      });
    }


let table;
function createTable(){
    if (selectedDevice == "") {
        return;
    }
    const obj = selectedDevice;
    const tableDiv = document.querySelector("#tabelle");
    if (table) {
    tableDiv.removeChild(table);
    }
    table = document.createElement('table');
    let row = table.insertRow();
                             
    const keys =  Object.keys(gdata[obj])
    let CellType = 'infocell';
    keys.forEach(infokey => {
        const field = Object.keys(gdata[obj][infokey]);
        field.forEach(fieldkey => {
            const value = gdata[obj][infokey][fieldkey];
            if (row.cells.length >= 6) { // if the current row has 8 cells, add a new row
                row = table.insertRow();
            }
            if(value == '- - - - >'){
                console.log(fieldkey, value);
                CellType = 'statcell';
                row = table.insertRow();
            }
            else{
                CellType = 'infocell';
            }
            const cell = row.insertCell();
            const fieldkeySpan = document.createElement("span");
            fieldkeySpan.textContent = fieldkey + ": ";
            fieldkeySpan.classList.add("fieldkey");

            const valueSpan = document.createElement("span");
            valueSpan.textContent = value;
            valueSpan.classList.add("value");
            valueSpan.classList.remove("value_alert", "value_norm");
            if (fieldkey == "Active" && value=="False"){
                valueSpan.classList.add("value_alert");
            } else{
                valueSpan.classList.add("value_norm");
            }
            if (fieldkey.substring(2) == "in_range"){
                valueSpan.classList.remove("value_alert", "value_norm");
                if(value == "0"){
                    valueSpan.textContent = "False";
                    valueSpan.classList.add("value_alert");
                } else{
                    valueSpan.textContent = "True";
                    valueSpan.classList.add("value_norm");
                }
            }
            if(value == '- - - - >'){
                row = table.insertRow();
            }
            cell.appendChild(fieldkeySpan);
            cell.appendChild(document.createElement("br"));
            cell.appendChild(document.createElement("br"));
            cell.appendChild(valueSpan);
            cell.setAttribute("colspan", "2");
            cell.classList.add(CellType); 
        });
    });
    tableDiv.appendChild(table);
}
        
function sendName(buttonId) {
    console.log("Button name: " + buttonId);
    selectedDevice = buttonId;
    createTable()
    }

    getTable()
    main();
