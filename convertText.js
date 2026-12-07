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

class Decoration {
    constructor(name, slots, skills) {
        this.name = name;
        this.slots = parseInt(slots);
        this.pos;
        this.neg = null;

        const regex1 = /(?<=\[).+?(?=\])/g
        const regex2 = /(?<=\{).+?(?=\})/g
        const skillString = skills.match(regex1)[0];
        let skillStringArray = [];


        skillString.split('||').forEach((skillString) => { skillStringArray.push(skillString.match(regex2)[0]) })
        this.pos = new Skill(...skillStringArray[0].split('|'))
        if (skillStringArray.length == 2) this.neg = new Skill(...skillStringArray[1].split('|'))
    }

    displayDeco() {
        let fullString = this.name + ", " + this.slots + " slots, containing: " + this.pos.name + " +" + this.pos.points + "";
        if (this.neg) fullString += ", " + this.neg.name + " " + this.neg.points + "";
        return fullString;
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

let activeSkillArray = [], decoArray = [];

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
    console.log(activeSkillArray)
}

async function readDecosFile() {
    const textBox = document.getElementById("text-box")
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

    decoArray.forEach(deco => {
        const stringP = document.createElement("p")
        const text = document.createTextNode(deco.displayDeco())
        stringP.appendChild(text)
        textBox.appendChild(stringP)
    })

    console.log(decoArray)
}

window.onload = function() {
    //convertText()
    //convertList();
    //readSkillFile();
    readDecosFile()
}