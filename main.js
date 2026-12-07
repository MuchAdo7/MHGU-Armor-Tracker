class Armor {
    constructor(armor,type,gender,name,defMin,defMax,fRes,wRes,tRes,iRes,dRes,slots,skills) {
        this.armor = parseInt(armor);
        this.type = parseInt(type);
        this.gender = parseInt(gender);
        this.name = name;
        this.defMin = parseInt(defMin);
        this.defMax = parseInt(defMax);
        this.fRes = parseInt(fRes);
        this.wRes = parseInt(wRes);
        this.tRes = parseInt(tRes);
        this.iRes = parseInt(iRes);
        this.dRes = parseInt(dRes);
        this.slots = parseInt(slots);
        this.skills = [];

        if(skills) {
            const regex1 = /(?<=\[).+?(?=\])/g
            const regex2 = /(?<=\{).+?(?=\})/g
            const skillString = skills.match(regex1)[0];
            let skillStringArray = [];
    
            skillString.split('||').forEach((skillString) => skillStringArray.push(skillString.match(regex2)[0]))
            skillStringArray.forEach((skill) => this.skills.push(new Skill(...skill.split('|'))))
        }
    }

    *getStats() {
        yield this.name;
        yield this.defMin;
        yield this.defMax;
        yield this.tyfRespe;
        yield this.wRes;
        yield this.tRes;
        yield this.iRes;
        yield this.dRes;
        yield this.slots;
        yield this.skills;
    }
}

class Skill {
    constructor(name, points) {
        this.name = name;
        this.points = parseInt(points);
    }

    *getSkill() {
        yield this.name;
        yield this.points;
    }
}

class ActiveSkill {
    constructor(name, skill, req) {
        this.name = name;
        this.skill = skill;
        this.req = req;
    }
}

// -------------------------------------
// --- NEEDED: SELECTED ARMOR OBJECT ---
// -------------------------------------


// Test variables to make sure systems work, delete once no longer needed
const psychic3 = new Skill("Psychic", 3)
const speedSetup3 = new Skill("Speed Setup", 3)

const detect = new ActiveSkill("Detect", "Psychic", 10)
const autotracker = new ActiveSkill("Autotracker", "Psychic", 15)

// const testArmor1 = new Armor(1,0,0,"Test1",1,25,1,1,0,0,1,2,[psychic3]);
// const testArmor2 = new Armor(1,0,0,"Test2",1,25,1,1,0,0,1,0,[psychic3, speedSetup3]);

let headArmor = []
let activeSkills = [detect, autotracker]

let armorArray = [], filteredArray = [];


// --------------------------------------
// --- NEEDED: FILTER TOGGLE FUNCTION ---
// --------------------------------------

export function filterArray() {
    const tFilter = document.querySelector("input[name=type]:checked").value
    const gFilter = document.querySelector("input[name=gender]:checked").value
    const slFilter = document.querySelector("input[name=slots]:checked").value
    let fArray = armorArray;
    filteredArray = []


    for(let i = 0; i < fArray.length; i++) { 
        if(tFilter == "blade") {
            if(fArray[i].type == 0) filteredArray.push(fArray[i])
        } else {
            if(fArray[i].type == 1) filteredArray.push(fArray[i])
        }
    }

    fArray = filteredArray
    filteredArray = []

    for(let i = 0; i < fArray.length; i++) { 
        if(gFilter == "male") {
            if(fArray[i].gender == 0 || fArray[i].gender == 2) filteredArray.push(fArray[i])
        } else {
            if(fArray[i].gender == 1 || fArray[i].gender == 2) filteredArray.push(fArray[i])
        }
    }

    fArray = filteredArray
    filteredArray = []

    for(let i = 0; i < fArray.length; i++) {
        switch (slFilter) {
            case "zero-slot":
                if (fArray[i].slots == 0) filteredArray.push(fArray[i])
                break;
            case "one-slot":
                if (fArray[i].slots == 1) filteredArray.push(fArray[i])
                break;
            case "two-slot":
                if (fArray[i].slots == 2) filteredArray.push(fArray[i])
                break
            case "three-slot":
                if (fArray[i].slots == 3) filteredArray.push(fArray[i])
                break;
        }
    }

    fillSelect();
}

// -------------------------------------
// --- NEEDED: SKILL FILTER FUNCTION ---
// -------------------------------------

// --------------------------------------
// --- NEEDED: ACTIVE SKILL FUNCTION ---
// --------------------------------------

function clearSelect() {
    const hSelect = document.getElementById('select-head');
    const cSelect = document.getElementById('select-chest');
    const aSelect = document.getElementById('select-arms');
    const wSelect = document.getElementById('select-waist');
    const lSelect = document.getElementById('select-legs');
    const selects = [hSelect,cSelect,aSelect,wSelect,lSelect]

    for(let i = 0; i < selects.length; i++) {
        for(let j = selects[i].options.length; j >= 0; j--) {
            selects[i].remove(j);
        }
    }
}

// Fills select dropdowns with appropriate armor pieces
function fillSelect() {
    clearSelect();
    for(let i = 0; i < filteredArray.length; i++) {
        switch(filteredArray[i].armor) {
            case 1:
                const hSelect = document.getElementById('select-head');
                hSelect.options[hSelect.options.length] = new Option(filteredArray[i].name, i)
                break;
            case 2:
                const cSelect = document.getElementById('select-chest');
                cSelect.options[cSelect.options.length] = new Option(filteredArray[i].name, i)
                break;
            case 3:
                const aSelect = document.getElementById('select-arms');
                aSelect.options[aSelect.options.length] = new Option(filteredArray[i].name, i)
                break;
            case 4:
                const wSelect = document.getElementById('select-waist');
                wSelect.options[wSelect.options.length] = new Option(filteredArray[i].name, i)
                break;
            case 5:
                const lSelect = document.getElementById('select-legs');
                lSelect.options[lSelect.options.length] = new Option(filteredArray[i].name, i)
                break;
        }
    }
}

// Fills table information for selected armor piece
function setArmor(armor) {
    clearSkills(armor);
    switch(armor) {
        case 1:
            const hSelect = document.getElementById("select-head");
            const hRow = document.getElementById("head-row");
            // Set textContent for each cell in head row to values of selected head armor (act appropriately for other cases)
            for (let i = 0; i < hRow.childElementCount; i++) hRow.children[i].textContent = Object.values(filteredArray[hSelect.value])[i+4]
            updateSkills(hSelect.value)
            break;
        case 2:
            const cSelect = document.getElementById("select-chest");
            const cRow = document.getElementById("chest-row");
            for (let i = 0; i < cRow.childElementCount; i++) cRow.children[i].textContent = Object.values(filteredArray[cSelect.value])[i+4]
            updateSkills(cSelect.value)
            break;
        case 3:
            const aSelect = document.getElementById("select-arms");
            const aRow = document.getElementById("arms-row");
            for (let i = 0; i < aRow.childElementCount; i++) aRow.children[i].textContent = Object.values(filteredArray[aSelect.value])[i+4]
            updateSkills(aSelect.value)
            break;
        case 4:
            const wSelect = document.getElementById("select-waist");
            const wRow = document.getElementById("waist-row");
            for (let i = 0; i < wRow.childElementCount; i++) wRow.children[i].textContent = Object.values(filteredArray[wSelect.value])[i+4]
            updateSkills(wSelect.value)
            break;
        case 5:
            const lSelect = document.getElementById("select-legs");
            const lRow = document.getElementById("legs-row");
            for (let i = 0; i < lRow.childElementCount; i++) lRow.children[i].textContent = Object.values(filteredArray[lSelect.value])[i+4]
            updateSkills(lSelect.value)
            break;
    }

    updateTotal();
    updateSkills();
}

// Adds stat totals of all armor pieces to show final build stats
function updateTotal() {
    const totalRow = document.getElementById("total-row");
    const statTable = document.getElementById("stat-box-body");

    // console.log(statTable)

    // Reset Total Row before doing math
    for(let i = 0; i < totalRow.childElementCount; i++) totalRow.children[i].textContent = "-";

    // Run through Stat Table rows
    for(let i = 0; i < statTable.childElementCount; i++) {
        const childRow = statTable.children[i];

        // Run through cells of each row
        for (let j = 0; j < childRow.childElementCount; j++) {
            const childCell = childRow.children[j]

            if(childCell.textContent != "-") {
                if(totalRow.children[j].textContent == "-") totalRow.children[j].textContent = "";
                totalRow.children[j].textContent = parseInt(totalRow.children[j].textContent || 0) + parseInt(childCell.textContent)
            }
        }
    }
}

// Recieves index for skill table column to be updated, hooks into skill table in HTML. If there are no skill points in cell
// of selected column, move to next row. If skill points in cell of selected column, empty cell and then check other cells in
// row. If no skill points found in row, delete row from table
function clearSkills(col) {
    const skillBox = document.getElementById("skill-box-body");
    let skillRow;

    // Run through rows of skillBox
    for (let i = 0; i < skillBox.childElementCount; i++){
        skillRow = skillBox.children[i];
        if (skillRow.children[col].textContent != "-") {
            skillRow.children[col].textContent = "-";

            let j = 1, inUse = false;

            // Run through cells of skillRow
            while (j < skillRow.childElementCount - 3 && inUse == false) {
                inUse = skillRow.children[j].textContent != "-";
                j++;
            }

            if (!inUse) {
                skillBox.removeChild(skillRow);
                i--;
            }
        }
    }
}

// Recieves index of specific armor piece, hooks into skill table in HTML. Runs through each skill on selected armor piece
// and checks to see if skill exists already on the table. If yes, adds skill's points to table. If no, adds new row to
// table for new skill and then adds skill's points
function updateSkills(armorIndex) {
    const skillBox = document.getElementById("skill-box-body");
    const armor = filteredArray[armorIndex];
    let skillRow;

    console.log(armor.skills.length)

    // Run through array of skills on armor
    for(let i = 0; i < armor.skills.length; i++) {
        let j = 0, found = false;

        // Run through rows of skillBox
        while (!found && j < skillBox.childElementCount) {
            skillRow = skillBox.children[j];
            found = skillRow.children[0].textContent == armor.skills[i].name;
            j++;
        }

        if (found) {
            skillRow.children[armor.armor].textContent = armor.skills[i].points;
        } else {
            skillRow = skillBox.insertRow(j);

            // Populate new skillRow
            for (let k = 0; k < 8; k++) {
                skillRow.insertCell(k);
                skillRow.children[k].textContent = "-";
            }
            skillRow.children[0].textContent = armor.skills[i].name
            skillRow.children[armor.armor].textContent = armor.skills[i].points;
        }
    }
}