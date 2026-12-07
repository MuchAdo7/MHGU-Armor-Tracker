class ActiveSkill {
    constructor(name = "", posTriggers = null, negTriggers = null) {
        this.name = name;
        this.posTriggers = [];
        this.negTriggers = [];

        if(posTriggers) posTriggers.forEach(e => this.posTriggers.push(new SkillEffect(...e)))
        if(negTriggers) negTriggers.forEach(e => this.negTriggers.push(new SkillEffect(...e)))
    }

    displaySkill() {
        let fullstring = this.name, posString = "", negString = ""
        if (this.posTriggers.length) {
            posString = ",["
            this.posTriggers.forEach((e,i) => {
                if(i) posString += "||";
                posString+= "{" + e.name + "|" + e.req + "|" + e.desc + "}";
            })
            posString += "]"
        }
        if(this.negTriggers.length) {
            negString = ",["
            this.negTriggers.forEach((e,i) => {
                if(i) negString += "||";
                negString+= "{" + e.name + "|" + e.req + "|" + e.desc + "}";
            })
            negString += "]"
        }
        fullstring += posString + negString
        return fullstring
    }
}

class SkillEffect {
    constructor(name, req, desc) {
        this.name = name;
        this.req = parseInt(req);
        this.desc = desc
    }
}

let activeSkillArray = []

async function convertText() {
    const startRegex = /(?<=^)(?=[A-Za-z])/g
    const betweenRegex = /(?<=[0-9])\s(?=[A-Za-z])/g
    const endRegex = /(?<=|([0-9]*)(-*))(?=$)/g
    const textBox = document.getElementById("text-box")
    let stringArray = []

    try {
        await fetch("./data/skill.txt")
        .then(res => res.text())
        .then(data => { stringArray = data.split('\n') })
    } catch (error) {
        console.error(error.message)
    }

    for(let i = 0; i < stringArray.length; i++) {
        stringArray[i] = stringArray[i].replace(startRegex, "[{")
        stringArray[i] = stringArray[i].replace(betweenRegex, "}||{")
        stringArray[i] = stringArray[i].replace(endRegex, "}]")

        const stringP = document.createElement("p")
        const text = document.createTextNode(stringArray[i])
        stringP.appendChild(text)
        textBox.appendChild(stringP)
    }
}

async function convertList() {
    const textBox = document.getElementById("text-box")
    let stringArray1 = [], stringArray2 = [], stringArray3 = [];

    try {
        await fetch("./data/armor-data-raw.txt")
        .then(res => res.text())
        .then(data => { stringArray1 = data.split('\n') })
    } catch (error) {
        console.error(error.message)
    }

    for (i = 0; i < stringArray1.length / 2; i++) { stringArray2.push(stringArray1[i]) }
    for (i = stringArray1.length / 2; i < stringArray1.length; i++) { stringArray3.push(stringArray1[i]) }

    for(let i = 0; i < stringArray1.length / 2; i++) {
        const pTag1 = document.createElement("p")
        const pTag2 = document.createElement("p")
        const text1 = document.createTextNode(stringArray2[i])
        const text2 = document.createTextNode(stringArray3[i])
        pTag1.appendChild(text1)
        pTag2.appendChild(text2)
        textBox.appendChild(pTag1)
        textBox.appendChild(pTag2)
    }
}

async function readActiveSkills() {
    const textBox = document.getElementById("text-box")

    let simpleSkillArray = []
    let simpleskillMatrix = []

    try {
        await fetch("./data/activeskill.txt")
        .then(res => res.text())
        .then(data => { simpleSkillArray = data.split(/\n(?=0)/g) })
    } catch (error) {
        console.error(error.message)
    }

    simpleSkillArray.forEach(e => simpleskillMatrix.push(e.split('\n')))
    simpleskillMatrix.forEach(e => {
        let skillName, posEffectArray = [], negEffectArray = [];
        e.forEach(f => {
            let skillType = f.split(",");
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

    activeSkillArray.forEach(e => {
        const stringP = document.createElement("p")
        const text = document.createTextNode(e.displaySkill())
        stringP.appendChild(text)
        textBox.appendChild(stringP)
    })
}

window.onload = function() {
    convertText()
    //convertList();
    //readActiveSkills();
}