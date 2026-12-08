class Armor {
    constructor(rarity,armor,type,gender,name,defMin,defMax,fRes,wRes,tRes,iRes,dRes,slots,skills) {
        this.rarity = parseInt(rarity);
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
        this.decos = [];

        if(skills) {
            const regex1 = /(?<=\[).+?(?=\])/g
            const regex2 = /(?<=\{).+?(?=\})/g
            const skillString = skills.match(regex1)[0];
            let skillStringArray = [];
    
            skillString.split('||').forEach((skillString) => skillStringArray.push(skillString.match(regex2)[0]))
            skillStringArray.forEach((skill) => this.skills.push(new Skill(...skill.split('|'))))
        }

        if(!isNaN(this.slots)) this.decos = Array.apply(null, Array(this.slots)).map(function(){})
    }
}

class Decoration {
    constructor(name, slots, skills) {
        this.name = name;
        this.slots = parseInt(slots);
        this.skills = []

        const regex1 = /(?<=\[).+?(?=\])/g
        const regex2 = /(?<=\{).+?(?=\})/g
        const skillString = skills.match(regex1)[0];
        let skillStringArray = [];

        skillString.split('||').forEach((skillString) => skillStringArray.push(skillString.match(regex2)[0]))
        skillStringArray.forEach((skill) => this.skills.push(new Skill(...skill.split('|'))))
    }
}

class Skill {
    constructor(name = null, points = 0) {
        this.name = name;
        this.points;
        this.torsoUp = false;

        if (!isNaN(points)) {
            this.points = parseInt(points)
        } else {
            this.points = "\u2713";
            this.torsoUp = true
        }
    }
}

class ActiveSkill {
    constructor(name = "", posTriggers = null, negTriggers = null) {
        this.name = name;
        this.posTriggers = [];
        this.negTriggers = [];

        if(posTriggers) posTriggers.forEach(pos => this.posTriggers.push(new SkillEffect(...pos)))
        if(negTriggers) negTriggers.forEach(neg => this.negTriggers.push(new SkillEffect(...neg)))
    }
}

class SkillEffect {
    constructor(name, req, desc) {
        this.name = name;
        this.req = parseInt(req);
        this.desc = desc
    }
}

class Filters {
    constructor() {
        this.rarity = false;
        this.type = false;
        this.gender = false;
        this.slots = false;
        this.skills = false;
    }

    *getFilters() {
        yield this.rarity;
        yield this.type;
        yield this.gender;
        yield this.slots;
        yield this.skills;
    }
}

// -------------------------------------
// --- NEEDED: SELECTED ARMOR OBJECT ---
// -------------------------------------

class ArmorSet {
        constructor(blank = new Armor(0,0,0,0,0,0,0,0,0,0,0,0,0), 
                head = blank, 
                chest = blank, 
                arms = blank, 
                waist = blank, 
                legs = blank) {
        this.empty = blank;
        this.head = head;
        this.chest = chest;
        this.arms = arms;
        this.waist = waist;
        this.legs = legs;
    }
}

// Test variables to make sure systems work, delete once no longer needed

// --- GLOBAL VARIABLES ---
// Object variables

let currentArmorSet = new ArmorSet();
let filters = new Filters();

// Array variables
let armorArray = [], fArmorArray = [], activeSkillArray = [], decoArray = [];

// Detects when filter toggle is turned on/off, enables or disables associated filter and then calls filterArray function
function filterToggle(filter, toggle) {
    switch(filter){
        case "r":
            const rFilter = document.getElementById("rarity-select")
            filters.rarity = false;
            rFilter.disabled = true;
            if (toggle.checked) {
                filters.rarity = true;
                rFilter.disabled = false;
            }
            break;
        case "t":
            const tFilters = document.querySelectorAll("input[name=type]")
            filters.type = false;
            tFilters.forEach(filter => filter.disabled = true)
            if (toggle.checked) {
                filters.type = true;
                tFilters.forEach(filter => filter.disabled = false)
            }
            break;
        case "g":
            const gFilters = document.querySelectorAll("input[name=gender]")
            filters.gender = false;
            gFilters.forEach(filter => filter.disabled = true)
            if (toggle.checked) {
                filters.gender = true;
                gFilters.forEach(filter => filter.disabled = false)
            }
            break;
        case "sl":
            const slFilters = document.querySelectorAll("input[name=slots]")
            filters.slots = false;
            slFilters.forEach(filter => filter.disabled = true)
            if (toggle.checked) {
                filters.slots = true;
                slFilters.forEach(filter => filter.disabled = false)
            }
            break;
        case "sk":
            const skFilter = document.getElementById("skill-select")
            filters.skills = false;
            skFilter.disabled = true;
            if (toggle.checked) {
                filters.skills = true;
                skFilter.disabled = false;
            }
            break;
    }

    filterArray();
}

// Checks which filters are enabled/disabled and filters armorArray by enabled filters, 
// saves to fArmorArray and then calls fillSelect function
function filterArray() {
    const rFilter = document.getElementById("rarity-select").value
    const tFilter = document.querySelector("input[name=type]:checked").value
    const gFilter = document.querySelector("input[name=gender]:checked").value
    const slFilter = document.querySelector("input[name=slots]:checked").value
    const skFilter = document.getElementById("skill-select").value
    let fArray = [];
    fArmorArray = armorArray;
    
    if (filters.rarity){
        fArray = []
        fArmorArray.forEach(armor => { if(armor.rarity == rFilter) fArray.push(armor) })
        fArmorArray = fArray
    }

    if (filters.type){
        fArray = []
        fArmorArray.forEach(armor => {
            if(tFilter == "blade") {
                if(armor.type == 0 || armor.type == 2) fArray.push(armor)
            } else {
                if(armor.type == 1 || armor.type == 2) fArray.push(armor)
            }
        })
        fArmorArray = fArray
    }
    
    if (filters.gender) {
        fArray = []
        fArmorArray.forEach(armor => {
            if(gFilter == "male") {
                if(armor.gender == 0 || armor.gender == 2) fArray.push(armor)
            } else {
                if(armor.gender == 1 || armor.gender == 2) fArray.push(armor)
            }
        })
        fArmorArray = fArray
    }

    if (filters.slots) {
        fArray = []
        fArmorArray.forEach(armor => {
            switch (slFilter) {
                case "zero-slot":
                    if (armor.slots == 0) fArray.push(armor)
                    break;
                case "one-slot":
                    if (armor.slots == 1) fArray.push(armor)
                    break;
                case "two-slot":
                    if (armor.slots == 2) fArray.push(armor)
                    break
                case "three-slot":
                    if (armor.slots == 3) fArray.push(armor)
                    break;
            }
        })
        fArmorArray = fArray
    }

    if (filters.skills) {
        fArray = fArmorArray.filter(armor => armor.skills.some(skill => skill.name == skFilter && skill.points > 0))
        fArmorArray = fArray
    }

    fillSelect();
}


function enableDecoSelect(armor) {
    const armorRow = document.getElementById("stat-box-body").rows[armor.armor - 1]
    let slotSelects = armorRow.cells[8].querySelectorAll("select");

    slotSelects.forEach(select => {
        select.value = 0;
        select.disabled = true;
    });
    for (let i = 0; i < armor.slots; i++) { slotSelects[i].disabled = false };

    fillDecoSelect(armor)
}

// Fills empty deco selects with decorations as big or smaller than remaining number of slots in associated armor
// -- NEEDED: Figure out how to 
function fillDecoSelect(armor) {
    const armorRow = document.getElementById("stat-box-body").rows[armor.armor - 1]
    let slotSelects = armorRow.cells[8].querySelectorAll("select"), fDecoArray = [], remainingSlots = armor.slots;

    // console.log(remainingSlots)
    slotSelects.forEach((select) => {
        if (!remainingSlots) select.value = 0;
        // console.log("Armor " + armor.armor + ", Deco " + i + ": " + select.value)
        const selDeco = decoArray[select.value - 1];
        if (selDeco) remainingSlots -= selDeco.slots;
    })
    
    // console.log(decoArray.filter(deco => deco.slots <= remainingSlots))
    
    slotSelects.forEach(select => {
        if (!parseInt(select.value)) {
            for(let j = select.options.length; j >= 1; j--) { select.remove(j) }
            fDecoArray = decoArray.filter(deco => deco.slots <= remainingSlots)

            fDecoArray.forEach((deco, j) => { 
                select.options[j+1] = new Option(deco.name, decoArray.findIndex(i => i.name == deco.name) + 1) 
            })
            //console.log(select.options)
        }
    })
    // console.log(armor)
}

// Adds selected decos to associated armor pieces in currentArmorSet
function decoToArmor(armorType) {
    switch(armorType) {
        case 1:
            fillDecoSelect(currentArmorSet.head);
            
            hSlotSelects = document.querySelectorAll("#head-slots > select")
            hSlotSelects.forEach((select, i) => {
                if (select.value) { currentArmorSet.head.decos[i] = decoArray[select.value - 1] }
            })
            if(currentArmorSet.head.skills[0].torsoUp) checkTorsoUp(armorType)
            // console.log(currentArmorSet.head)
            break;
        case 2:
            fillDecoSelect(currentArmorSet.chest);
            
            cSlotSelects = document.querySelectorAll("#chest-slots > select")
            cSlotSelects.forEach((select, i) => {
                if (select.value) currentArmorSet.chest.decos[i] = decoArray[select.value - 1];
            })
            checkTorsoUp(armorType)
            break;
        case 3:
            fillDecoSelect(currentArmorSet.arms);
            
            aSlotSelects = document.querySelectorAll("#arms-slots > select")
            aSlotSelects.forEach((select, i) => {
                if (select.value) currentArmorSet.arms.decos[i] = decoArray[select.value - 1];
            })
            if(currentArmorSet.arms.skills[0].torsoUp) checkTorsoUp(armorType)
            break;
        case 4:
            fillDecoSelect(currentArmorSet.waist);
            
            wSlotSelects = document.querySelectorAll("#waist-slots > select")
            wSlotSelects.forEach((select, i) => {
                if (select.value) currentArmorSet.waist.decos[i] = decoArray[select.value - 1];
            })
            if(currentArmorSet.waist.skills[0].torsoUp) checkTorsoUp(armorType)
            break;
        case 5:
            fillDecoSelect(currentArmorSet.legs);
            
            lSlotSelects = document.querySelectorAll("#legs-slots > select")
            lSlotSelects.forEach((select, i) => {
                if (select.value) currentArmorSet.legs.decos[i] = decoArray[select.value - 1];
            })
            if(currentArmorSet.legs.skills[0].torsoUp) checkTorsoUp(armorType)
            break;
    }

    clearSkills(armorType);
    updateSkills()
    updateTotal();
}

function clearDecoSelect(armorType) {

}

// Clears armor selects before selects get refilled
function clearSelect() {
    const hSelect = document.getElementById('select-head');
    const cSelect = document.getElementById('select-chest');
    const aSelect = document.getElementById('select-arms');
    const wSelect = document.getElementById('select-waist');
    const lSelect = document.getElementById('select-legs');
    const selects = [hSelect,cSelect,aSelect,wSelect,lSelect]

    selects.forEach(select => {for(let j = select.options.length; j >= 0; j--) select.remove(j) })
}

// Fills select dropdowns with appropriate armor pieces
function fillSelect() {
    clearSelect();
    fArmorArray.forEach((armor, i) => {
        switch(armor.armor) {
            case 1:
                const hSelect = document.getElementById('select-head');
                hSelect.options[hSelect.options.length] = new Option(armor.name, i)
                break;
            case 2:
                const cSelect = document.getElementById('select-chest');
                cSelect.options[cSelect.options.length] = new Option(armor.name, i)
                break;
            case 3:
                const aSelect = document.getElementById('select-arms');
                aSelect.options[aSelect.options.length] = new Option(armor.name, i)
                break;
            case 4:
                const wSelect = document.getElementById('select-waist');
                wSelect.options[wSelect.options.length] = new Option(armor.name, i)
                break;
            case 5:
                const lSelect = document.getElementById('select-legs');
                lSelect.options[lSelect.options.length] = new Option(armor.name, i)
                break;
        }
    })
    for(let i = 0; i < fArmorArray.length; i++) {
    }
}

function fillSkillSelect() {
    activeSkillArray.forEach((skill) => {
        const skillSelect = document.getElementById('skill-select');
        skillSelect.options[skillSelect.options.length] = new Option(skill.name, skill.name)
    })

}

// Fills table information for selected armor piece
function setArmor(armorType) {
    switch(armorType) {
        case 1:
            const headP = document.getElementById("s-head")
            const hSelect = document.getElementById("select-head");
            const hRow = document.getElementById("head-row");
            headP.textContent = fArmorArray[hSelect.value].name
            // Set textContent for each cell in head row to values of selected head armor (act appropriately for other cases)
            for (let i = 0; i < hRow.childElementCount - 1; i++) hRow.children[i].textContent = Object.values(fArmorArray[hSelect.value])[i+5]
            currentArmorSet.head = fArmorArray[hSelect.value]
            enableDecoSelect(currentArmorSet.head);
            if(currentArmorSet.head.skills[0].torsoUp) { checkTorsoUp(armorType) }
            break;
        case 2:
            const chestP = document.getElementById("s-chest")
            const cSelect = document.getElementById("select-chest");
            const cRow = document.getElementById("chest-row");
            chestP.textContent = fArmorArray[cSelect.value].name
            for (let i = 0; i < cRow.childElementCount - 1; i++) cRow.children[i].textContent = Object.values(fArmorArray[cSelect.value])[i+5]
            currentArmorSet.chest = fArmorArray[cSelect.value]
            enableDecoSelect(currentArmorSet.chest);
            checkTorsoUp(armorType)
            break;
        case 3:
            const armsP = document.getElementById("s-arms")
            const aSelect = document.getElementById("select-arms");
            const aRow = document.getElementById("arms-row");
            armsP.textContent = fArmorArray[aSelect.value].name
            for (let i = 0; i < aRow.childElementCount - 1; i++) aRow.children[i].textContent = Object.values(fArmorArray[aSelect.value])[i+5]
            currentArmorSet.arms = fArmorArray[aSelect.value]
            enableDecoSelect(currentArmorSet.arms);
            if(currentArmorSet.arms.skills[0].torsoUp) checkTorsoUp(armorType)
            break;
        case 4:
            const waistP = document.getElementById("s-waist")
            const wSelect = document.getElementById("select-waist");
            const wRow = document.getElementById("waist-row");
            waistP.textContent = fArmorArray[wSelect.value].name
            for (let i = 0; i < wRow.childElementCount - 1; i++) wRow.children[i].textContent = Object.values(fArmorArray[wSelect.value])[i+5]
            currentArmorSet.waist = fArmorArray[wSelect.value]
            enableDecoSelect(currentArmorSet.waist);
            if(currentArmorSet.waist.skills[0].torsoUp) checkTorsoUp(armorType)
            break;
        case 5:
            const legsP = document.getElementById("s-legs")
            const lSelect = document.getElementById("select-legs");
            const lRow = document.getElementById("legs-row");
            legsP.textContent = fArmorArray[lSelect.value].name
            for (let i = 0; i < lRow.childElementCount - 1; i++) lRow.children[i].textContent = Object.values(fArmorArray[lSelect.value])[i+5]
            currentArmorSet.legs = fArmorArray[lSelect.value]
            enableDecoSelect(currentArmorSet.legs);
            if(currentArmorSet.legs.skills[0].torsoUp) checkTorsoUp(armorType)
            break;
    }

    clearSkills(armorType);
    updateSkills()
    updateTotal();
}

// Adds stat totals of all armor pieces to show final build stats
function updateTotal() {
    const totalRow = document.getElementById("total-row");
    const statTable = document.getElementById("stat-box-body");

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
    for (let i = 0; i < skillBox.rows.length; i++){
        skillRow = skillBox.rows[i];
        if (skillRow.cells[col].textContent != "-") {
            skillRow.cells[col].textContent = "-";

            let j = 1, inUse = false;

            // Run through cells of skillRow
            while (j < skillRow.cells.length - 3 && inUse == false) {
                inUse = skillRow.cells[j].textContent != "-";
                j++;
            }

            skillRow.cells[6].textContent = "-";
            skillRow.cells[7].textContent = "-";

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
function updateSkills() {
    const skillBox = document.getElementById("skill-box-body");
    const armorSet = Object.values(currentArmorSet);
    let skillRow;
    
    armorSet.forEach((armor) => {
        let skillArray = []

        // console.log(armor)
        
        if (armor.armor) {
            armor.skills.forEach(skill => skillArray.push(skill))
            armor.decos.forEach(deco => { if(deco) deco.skills.forEach(skill => skillArray.push(skill)) })

            // Run through array of skills on armor
            skillArray.forEach(skill => {
                let j = 0, found = false;

                // Run through rows of skillBox
                while (!found && j < skillBox.childElementCount) {
                    skillRow = skillBox.children[j];
                    found = skillRow.children[0].textContent == skill.name;
                    j++;
                }

                if (found) {
                        skillRow.children[armor.armor].textContent = skill.points;
                    // }
                } else {
                    skillRow = skillBox.insertRow(j);

                    // Populate new skillRow
                    for (let k = 0; k < 8; k++) {
                        skillRow.insertCell(k);
                        skillRow.cells[k].textContent = "-";
                        if (k == 7) { skillRow.cells[7].classList.add("skill-name")}
                    }
                    skillRow.children[0].textContent = skill.name
                    skillRow.children[armor.armor].textContent = skill.points;
                }
            })
        }
    })

    console.log(currentArmorSet)
    totalSkills()
}

function checkTorsoUp(selArmor) {
    let armorSet = Object.values(currentArmorSet)
    console.log("Num Skills: " + armorSet[selArmor].skills.length)
    console.log("Armor Type: " + armorSet[selArmor].armor)
    if(selArmor == 2) {
        armorSet.forEach(armor => {
            if(armor.skills.length && armor.armor != 2 && armor.skills[0].torsoUp) {
                for (let i = armor.skills.length; i > 1; i--) { armor.skills.pop(i) }
                for (let i = armor.decos.length; i > 1; i--) { armor.decos.pop(i) }
                clearSkills(armor.armor)
                armorSet[selArmor].skills.forEach(skill => armor.skills.push(skill))
                armor.decos = armorSet[selArmor].decos;
            }
        })
    } else if (armorSet[selArmor].skills.length && armorSet[selArmor].skills[0].torsoUp) {
        for (let i = armorSet[selArmor].skills.length; i > 1; i--) { armorSet[selArmor].skills.pop(i) }
        for (let i = armorSet[selArmor].decos.length; i > 1; i--) { armorSet[selArmor].decos.pop(i) }
        armorSet[2].skills.forEach(skill => armorSet[selArmor].skills.push(skill))
        console.log(selArmor)
        armorSet[selArmor].decos = armorSet[2].decos;
    }

    currentArmorSet = new ArmorSet(...armorSet)
}

// Adds skill points together for each row and stores them in Total column, 
// calls checkSkillActivation() if skill total is high/low enough
function totalSkills() {
    const skillBox = document.getElementById("skill-box-body");
    let skillRow, curChild, rowTotal, skillTotal;

    // Loops through rows in skillBox
    for (let i = 0; i < skillBox.rows.length; i++) {
        skillRow = skillBox.rows[i];
        rowTotal = skillRow.cells[6];
        skillTotal = 0;

        // Loops through point cells in skillRow and adds together points into skillTotal
        for (let j = 1; j < skillRow.cells.length - 2; j++) {
            curChild = skillRow.cells[j];
            if(skillRow.firstChild.textContent != "Torso Up" && curChild.textContent != "-") {
                skillTotal += parseInt(curChild.textContent)
            }
        }

        rowTotal.textContent = skillTotal;
        if (skillTotal >= 10 || skillTotal <= -10) checkSkillActivation();
    }

    // Sorts rows in Skillbox by Total points high to low
    Array.from(skillBox.rows)
        .sort((a, b) => b.cells[6].textContent - a.cells[6].textContent)
        .forEach(tr => skillBox.appendChild(tr));

}

// 
function checkSkillActivation() {
    const skillBox = document.getElementById("skill-box-body");

    // Loops through rows in skillBox and grabs associated ActiveSkill from activeSkillArray
    for (let i = 0; i < skillBox.rows.length; i++) {
        const skillRow = skillBox.rows[i];
        const skillName = skillRow.cells[0].textContent
        const activeSkill = activeSkillArray.find(skill => skill.name == skillName)
        let rowTotal = 0, aSkillCell = skillRow.cells[7];
        
        if (skillName != "Torso Up") { rowTotal = parseInt(skillRow.cells[6].textContent) }

        if (rowTotal > 0) { 
            let activate = false, i = 0;

            // Loops through posTriggers of activeSkill highest to lowest and finds first trigger that activates
            while(activate == false && i < activeSkill.posTriggers.length) {
                if(rowTotal >= activeSkill.posTriggers[i].req) {
                    activate = true;

                    let aSkillDesc = document.createElement("span")
                    aSkillDesc.classList.add("skill-desc")
                    aSkillDesc.textContent = activeSkill.posTriggers[i].desc;

                    aSkillCell.textContent = activeSkill.posTriggers[i].name;
                    aSkillCell.appendChild(aSkillDesc);
                }
                i++;
            }
        } else if (activeSkill.negTriggers.length > 0) {
            let activate = false, i = activeSkill.negTriggers.length - 1;

            // Loops through negTriggers of activeSkill lowest to highest and finds first trigger that activates
            while(activate == false && i >= 0) {
                if(rowTotal <= activeSkill.negTriggers[i].req) {
                    activate = true;

                    let aSkillDesc = document.createElement("span")
                    aSkillDesc.classList.add("skill-desc")
                    aSkillDesc.textContent = activeSkill.negTriggers[i].desc;

                    aSkillCell.textContent = activeSkill.negTriggers[i].name;
                    aSkillCell.appendChild(aSkillDesc);
                }

                i--;
            }
        }
    }
}


// Reads armor data file, splits each line of data into array of strings, feeds each string into
// Armor constructor and adds each new Armor object to armorArray
async function readArmorFile() {
    try {
        await fetch("./data/armor-data.txt")
        .then(res => res.text())
        .then(data => {
            const stringArray = data.split('\n');

            // Add new Armor objects for each string in stringArray
            stringArray.forEach(string => { if(string.length > 10) armorArray.push(new Armor(...String.raw`${string}`.split(','))) })
        })
    } catch (error) {
        console.error(error.message)
    }

    console.log(armorArray)
    filterArray()
}

async function readSkillFile() {
    let skillStringArray = []
    let skillStringMatrix = []

    try {
        await fetch("./data/activeskill.txt")
        .then(res => res.text())
        .then(data => { skillStringArray = data.split(/\n(?=0)/g) })
    } catch (error) {
        console.error(error.message)
    }

    skillStringArray.forEach(skillString => skillStringMatrix.push(skillString.split('\n')))
    skillStringMatrix.forEach(stringArray => {
        let skillName, posEffectArray = [], negEffectArray = [];
        stringArray.forEach(skillString => {
            let skillType = skillString.split("||");
            switch(parseInt(skillType[0])) {
                case 0:
                    skillName = skillType[1];
                    break;
                case 1:
                    posEffectArray.push(skillType[1].split('|'))
                    break;
                case 2:
                    negEffectArray.push(skillType[1].split('|'))
                    break;
            }
        })

        activeSkillArray.push(new ActiveSkill(skillName, posEffectArray, negEffectArray))
    })

    fillSkillSelect();
}

async function readDecosFile() {
    let stringArray = []

    try {
        await fetch("./data/decos.txt")
        .then(res => res.text())
        .then(data => { stringArray = data.split('\n') })
    } catch (error) {
        console.error(error.message)
    }

    stringArray.forEach(string => {
        decoArray.push(new Decoration(...string.split(',')))
    })
    // console.log(decoArray)
}

// On start up, scan armor data file and create array of armor pieces
// Filter appropriate armor pieces to each dropdown select
window.onload = function () {
    readDecosFile();
    readSkillFile();
    readArmorFile();
}