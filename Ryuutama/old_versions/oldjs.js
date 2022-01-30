var translationLang = getTranslationLanguage();

function compareDieToBase(baseDie, newDie) {
    if (newDie < baseDie) {
        return "reduced";
    } else if (newDie > baseDie) {
        return "increased";
    } else {
        return "default";
    }
}

function htmlEncodeString(string) {
    var codedLetters = "";
    for (let letter of string) {
        codedLetters = codedLetters + `&#${letter.charCodeAt()};`;
    }
    return codedLetters;
}

function sheetVersionUpdater(currentVersion) {
    if (currentVersion < 1) {
        console.log("Updating to version 1");
        getSectionIDs("repeating_skills", (skillsArray) => {
            skillsArray.forEach((id) => {
                updateRepeatingSkill("A", id);
                updateRepeatingSkill("B", id);
            });
        });
        getAttrs(["version"], function (values) {
            setAttrs({ version: 1 });
        });
    }
}

function formatStatLetters(statA, statB) {
    console.log(statB);
    if (statA == "empty-string" && statB == "empty-string") {
        return "";
    } else {
        return " [" + getTranslationByKey(statA) + "+" + getTranslationByKey(statB) + "]";
    }
}

function updateRepeatingSkill(letter, id = null) {
    let base;
    id ? (base = `repeating_skills_${id}`) : (base = `repeating_skills`);
    getAttrs([`${base}_skillName${letter}`, `${base}_skillName${letter}Button`, `${base}_skillDie1${letter}`, `${base}_skillDie2${letter}`], function (values) {
        newName = values[`${base}_skillName${letter}`] + formatStatLetters(values[`${base}_skillDie1${letter}`], values[`${base}_skillDie2${letter}`]);
        setAttrs({
            [`${base}_skillName${letter}Button`]: newName,
        });
    });
}

on("sheet:opened", () => {
    getAttrs(["version"], (v) => {
        sheetVersionUpdater(parseFloat(v.version) || 0);
    });
});

on("change:injury change:condition", function () {
    getAttrs(["condition", "injury"], function (values) {
        setAttrs({
            injured: parseInt(values.injury) > parseInt(values.condition) ? 2 : 0,
        });
    });
});

on("change:poison change:condition", function () {
    getAttrs(["condition", "poison"], function (values) {
        setAttrs({
            poisoned: parseInt(values.poison) > parseInt(values.condition) ? 2 : 0,
        });
    });
});

on("change:sickness change:condition", function () {
    getAttrs(["condition", "sickness"], function (values) {
        setAttrs({
            sick: parseInt(values.sickness) > parseInt(values.condition) ? 2 : 0,
        });
    });
});

on("change:exhaustion change:condition", function () {
    getAttrs(["condition", "exhaustion"], function (values) {
        setAttrs({
            exhausted: parseInt(values.exhaustion) > parseInt(values.condition) ? 2 : 0,
        });
    });
});

on("change:muddle change:condition", function () {
    getAttrs(["condition", "muddle"], function (values) {
        setAttrs({
            muddled: parseInt(values.muddle) > parseInt(values.condition) ? 2 : 0,
        });
    });
});

on("change:shock change:condition", function () {
    getAttrs(["condition", "shock"], function (values) {
        setAttrs({
            shocked: parseInt(values.shock) > parseInt(values.condition) ? 2 : 0,
        });
    });
});

on("change:str change:poisoned change:sick change:shocked change:bonus change:condition", function () {
    getAttrs(["str", "poisoned", "sick", "shocked", "bonus", "condition", "strDieStatus"], function (values) {
        const newDiceCalc = Math.min(
            12,
            Math.max(
                4,
                parseInt(values.str) -
                    parseInt(values.poisoned) -
                    parseInt(values.sick) -
                    (translationLang == "fr" ? 0 : parseInt(values.shocked)) +
                    (values.bonus == "STR" && parseInt(values.condition) >= 10 ? 2 : 0)
            )
        );
        setAttrs({
            currentStr: newDiceCalc,
            strDieStatus: compareDieToBase(values.str, newDiceCalc),
        });
    });
});

on("change:dex change:injured change:sick change:shocked change:bonus change:condition", function () {
    getAttrs(["dex", "injured", "sick", "shocked", "bonus", "condition", "dexDieStatus"], function (values) {
        const newDiceCalc = Math.min(
            12,
            Math.max(
                4,
                parseInt(values.dex) -
                    parseInt(values.injured) -
                    parseInt(values.sick) -
                    (translationLang == "fr" ? 0 : parseInt(values.shocked)) +
                    (values.bonus == "DEX" && parseInt(values.condition) >= 10 ? 2 : 0)
            )
        );
        setAttrs({
            currentDex: newDiceCalc,
            dexDieStatus: compareDieToBase(values.dex, newDiceCalc),
        });
    });
});

on("change:int change:muddled change:sick change:shocked change:bonus change:condition", function () {
    getAttrs(["int", "muddled", "sick", "shocked", "bonus", "condition", "intDieStatus"], function (values) {
        const newDiceCalc = Math.min(
            12,
            Math.max(
                4,
                parseInt(values.int) -
                    parseInt(values.muddled) -
                    (translationLang == "fr" ? 0 : parseInt(values.sick)) -
                    parseInt(values.shocked) +
                    (values.bonus == "INT" && parseInt(values.condition) >= 10 ? 2 : 0)
            )
        );
        setAttrs({
            currentInt: newDiceCalc,
            intDieStatus: compareDieToBase(values.int, newDiceCalc),
        });
    });
});

on("change:spi change:exhausted change:sick change:shocked change:bonus change:condition", function () {
    getAttrs(["spi", "exhausted", "sick", "shocked", "bonus", "condition", "spiDieStatus"], function (values) {
        const newDiceCalc = Math.min(
            12,
            Math.max(
                4,
                parseInt(values.spi) -
                    parseInt(values.exhausted) -
                    (translationLang == "fr" ? 0 : parseInt(values.sick)) -
                    parseInt(values.shocked) +
                    (values.bonus == "SPI" && parseInt(values.condition) >= 10 ? 2 : 0)
            )
        );
        setAttrs({
            currentSpi: newDiceCalc,
            spiDieStatus: compareDieToBase(values.spi, newDiceCalc),
        });
    });
});

on("change:condition change:class1 change:class2", function () {
    getAttrs(["condition", "class1", "class2"], function (values) {
        var tipTopShape = 10 - (values.class1 == "Navigator" ? 1 : 0) - (values.class2 == "Navigator" ? 1 : 0);
        setAttrs({
            outOfShape: parseInt(values.condition) <= 2 && parseInt(values.condition) > 0 ? 1 : 0,
            tipTopShape: parseInt(values.condition) >= tipTopShape ? 1 : 0,
            conditionDeath: parseInt(values.condition) <= 0 ? 1 : 0,
        });
    });
});

on("change:healthPoints change:healthPoints_max change:condition", function () {
    getAttrs(["healthPoints", "healthPoints_max", "condition"], function (values) {
        setAttrs({
            hpUnconscious: parseInt(values.healthPoints) <= 0 && parseInt(values.healthPoints) > 0 - parseInt(values.condition) ? 1 : 0,
            hpDeath: parseInt(values.healthPoints) <= 0 - parseInt(values.condition) ? 1 : 0,
        });
    });
});

on("change:mentalPoints", function () {
    getAttrs(["mentalPoints"], function (values) {
        setAttrs({
            mpUnconscious: parseInt(values.mentalPoints) <= 0 ? 1 : 0,
        });
    });
});

on("change:type1 change:type2", function () {
    getAttrs(["type1", "type2"], function (values) {
        setAttrs({
            typeDamageMod: (values.type1 == "Attack" ? 1 : 0) + (values.type2 == "Attack" ? 1 : 0),
            typeInitiativeMod: (values.type1 == "Technical" ? 1 : 0) + (values.type2 == "Technical" ? 1 : 0),
            showAttackTypeMastery: values.type1 == "Attack" || values.type2 == "Attack" ? 1 : 0,
            showSecondAttackTypeMastery: values.type1 == "Attack" && values.type2 == "Attack" ? 1 : 0,
        });
    });
});

on("change:showAttackTypeMastery", function () {
    getAttrs(["showAttackTypeMastery"], function (values) {
        if (parseInt(values.showAttackTypeMastery) == 0) {
            setAttrs({
                attackTypeMastery: 0,
            });
        }
    });
});

on("change:showSecondAttackTypeMastery", function () {
    getAttrs(["showSecondAttackTypeMastery"], function (values) {
        if (parseInt(values.showSecondAttackTypeMastery) == 0) {
            setAttrs({
                attackTypeMastery2: 0,
            });
        }
    });
});

on("change:class1 change:class2 change:class1Other change:class2Other", function () {
    getAttrs(["class1", "class2", "class1Other", "class2Other"], function (values) {
        setAttrs({
            classTravelMod: (values.class1 == "Minstrel" ? 1 : 0) + (values.class2 == "Minstrel" ? 1 : 0),
            classDirectionMod:
                (values.class1 == "Minstrel" ? 1 : 0) +
                (values.class2 == "Minstrel" ? 1 : 0) +
                (values.class1 == "Navigator" ? 2 : 0) +
                (values.class2 == "Navigator" ? 2 : 0) -
                (values.class1 == "Navigator" && values.class2 == "Navigator" ? 1 : 0),
            classCampMod: (values.class1 == "Minstrel" ? 1 : 0) + (values.class2 == "Minstrel" ? 1 : 0),
            classNegotiationMod: (values.class1 == "Merchant" ? 1 : 0) + (values.class2 == "Merchant" ? 1 : 0),
            classConditionMod: (values.class1 == "Farmer" ? 1 : 0) + (values.class2 == "Farmer" ? 1 : 0),
            classSkillBonus: values.class1 != null && values.class1 == values.class2 && (values.class1 != "Other" || values.class1Other == values.class2Other) ? 1 : 0,
            showArtisanSkills: values.class1 == "Artisan" || values.class2 == "Artisan" ? 1 : 0,
            showFarmerSkills: values.class1 == "Farmer" || values.class2 == "Farmer" ? 1 : 0,
            showHealerSkills: values.class1 == "Healer" || values.class2 == "Healer" ? 1 : 0,
            showHunterSkills: values.class1 == "Hunter" || values.class2 == "Hunter" ? 1 : 0,
            showNavigatorSkills: values.class1 == "Navigator" || values.class2 == "Navigator" ? 1 : 0,
            showMerchantSkills: values.class1 == "Merchant" || values.class2 == "Merchant" ? 1 : 0,
            showMinstrelSkills: values.class1 == "Minstrel" || values.class2 == "Minstrel" ? 1 : 0,
            showNobleSkills: values.class1 == "Noble" || values.class2 == "Noble" ? 1 : 0,
            showWeaponGrace: values.class1 == "Noble" || values.class2 == "Noble" ? 1 : 0,
            showSecondWeaponGrace: values.class1 == "Noble" && values.class2 == "Noble" ? 1 : 0,
            animals_max: 1 + (values.class1 == "Merchant" || values.class1 == "Farmer" ? 2 : 0) + (values.class2 == "Merchant" || values.class2 == "Farmer" ? 2 : 0),
        });
    });
});

on("change:showWeaponGrace", function () {
    getAttrs(["showWeaponGrace"], function (values) {
        if (parseInt(values.showWeaponGrace) == 0) {
            setAttrs({
                weaponGrace: 0,
            });
        }
    });
});

on("change:showSecondWeaponGrace", function () {
    getAttrs(["showSecondWeaponGrace"], function (values) {
        if (parseInt(values.showSecondWeaponGrace) == 0) {
            setAttrs({
                weaponGrace2: 0,
            });
        }
    });
});

on(
    "change:repeating_containers remove:repeating_containers change:repeating_animals remove:repeating_animals change:currentStr change:level change:type1 change:type2 change:class1 change:class2 change:species",
    function () {
        getSectionIDs("repeating_containers", function (containerIdArray) {
            getSectionIDs("repeating_animals", function (animalIdArray) {
                var fieldNames = ["currentStr", "level", "type1", "type2", "class1", "class2", "species"];
                for (var i = 0; i < containerIdArray.length; i++) {
                    fieldNames.push("repeating_containers_" + containerIdArray[i] + "_containerCapacity");
                    fieldNames.push("repeating_containers_" + containerIdArray[i] + "_containerWater");
                }
                for (var i = 0; i < animalIdArray.length; i++) {
                    fieldNames.push("repeating_animals_" + animalIdArray[i] + "_animalCapacity");
                }
                var containerItemCapacities = 0;
                var containerWaterCapacities = 0;
                getAttrs(fieldNames, function (values) {
                    for (var i = 0; i < containerIdArray.length; i++) {
                        if (values["repeating_containers_" + containerIdArray[i] + "_containerWater"] == 1) {
                            containerWaterCapacities += parseInt(values["repeating_containers_" + containerIdArray[i] + "_containerCapacity"]);
                        } else {
                            containerItemCapacities += parseInt(values["repeating_containers_" + containerIdArray[i] + "_containerCapacity"]);
                        }
                    }
                    for (var i = 0; i < animalIdArray.length; i++) {
                        containerItemCapacities += parseInt(values["repeating_animals_" + animalIdArray[i] + "_animalCapacity"]);
                    }
                    var maximumLoad =
                        parseInt(values.currentStr) +
                        parseInt(values.level) +
                        2 +
                        (values.type1 == "Technical" ? 3 : 0) +
                        (values.type2 == "Technical" ? 3 : 0) +
                        (values.class1 == "Farmer" ? 3 : 0) +
                        (values.class2 == "Farmer" ? 3 : 0) +
                        (values.species == "Koneko Goblin" ? 3 : 0);
                    setAttrs({
                        capacity_max: maximumLoad + containerItemCapacities,
                        weaponCapacity_max: maximumLoad,
                        water_max: containerWaterCapacities,
                    });
                });
            });
        });
    }
);

on("change:repeating_containers remove:repeating_containers change:repeating_items remove:repeating_items", function () {
    getSectionIDs("repeating_containers", function (containerIdArray) {
        getSectionIDs("repeating_items", function (itemIdArray) {
            var fieldNames = [];
            for (var i = 0; i < containerIdArray.length; i++) {
                fieldNames.push("repeating_containers_" + containerIdArray[i] + "_containerSize");
            }
            for (var i = 0; i < itemIdArray.length; i++) {
                fieldNames.push("repeating_items_" + itemIdArray[i] + "_itemSize");
                fieldNames.push("repeating_items_" + itemIdArray[i] + "_itemCount");
            }
            var totalBurden = 0;
            getAttrs(fieldNames, function (values) {
                for (var i = 0; i < containerIdArray.length; i++) {
                    totalBurden += parseInt(values["repeating_containers_" + containerIdArray[i] + "_containerSize"]);
                }
                for (var i = 0; i < itemIdArray.length; i++) {
                    totalBurden += parseInt(values["repeating_items_" + itemIdArray[i] + "_itemSize"]) * parseInt(values["repeating_items_" + itemIdArray[i] + "_itemCount"]);
                }
                setAttrs({
                    capacity: totalBurden,
                });
            });
        });
    });
});

on("change:capacity change:capacity_max change:applyOverburdenPenalty", function () {
    getAttrs(["capacity", "capacity_max", "applyOverburdenPenalty"], function (values) {
        setAttrs({
            overburdenPenalty: parseInt(values.applyOverburdenPenalty) * Math.max(0, parseInt(values.capacity) - parseInt(values.capacity_max)),
            overCapacity: parseInt(values.capacity) > parseInt(values.capacity_max) ? 1 : 0,
        });
    });
});

on("change:overburdenPenalty", function () {
    getAttrs(["overburdenPenalty"], function (values) {
        setAttrs({
            overBurdened: parseInt(values.overburdenPenalty) > 0 ? 1 : 0,
        });
    });
});

on("change:repeating_armor:armorPenalty remove:repeating_armor", function () {
    getSectionIDs("repeating_armor", function (armorIdArray) {
        var fieldNames = [];
        for (var i = 0; i < armorIdArray.length; i++) {
            fieldNames.push("repeating_armor_" + armorIdArray[i] + "_armorPenalty");
        }
        var totalPenalty = 0;
        getAttrs(fieldNames, function (values) {
            for (var i = 0; i < armorIdArray.length; i++) {
                totalPenalty += parseInt(values["repeating_armor_" + armorIdArray[i] + "_armorPenalty"]);
            }
            setAttrs({
                armorPenalty: totalPenalty,
            });
        });
    });
});

on("change:repeating_animals remove:repeating_animals", function () {
    getSectionIDs("repeating_animals", function (idarray) {
        setAttrs({
            animals: idarray.length,
        });
    });
});

on("change:animals change:animals_max", function () {
    getAttrs(["animals", "animals_max"], function (values) {
        setAttrs({
            tooManyAnimals: parseInt(values.animals) > parseInt(values.animals_max) ? 1 : 0,
        });
    });
});

on("change:water", function () {
    getAttrs(["water"], function (values) {
        setAttrs({
            outOfWater: parseInt(values.water) == 0 ? 1 : 0,
        });
    });
});

on("change:repeating_weapons:weaponClassification", function () {
    getAttrs(["repeating_weapons_weaponClassification", "initialMastery", "attackTypeMastery", "attackTypeMastery2", "weaponGrace", "weaponGrace2"], function (values) {
        var masteries = [values.initialMastery, values.attackTypeMastery, values.attackTypeMastery2];
        setAttrs({
            repeating_weapons_weaponGraceMod:
                (values.repeating_weapons_weaponClassification == values.weaponGrace && masteries.indexOf(values.weaponGrace) > -1 ? 1 : 0) +
                (values.repeating_weapons_weaponClassification == values.weaponGrace2 && masteries.indexOf(values.weaponGrace2) > -1 ? 1 : 0),
        });
    });
});

on("change:initialMastery change:attackTypeMastery change:attackTypeMastery2 change:weaponGrace change:weaponGrace2", function () {
    getSectionIDs("repeating_weapons", function (weaponIdArray) {
        var fieldNames = ["initialMastery", "attackTypeMastery", "attackTypeMastery2", "weaponGrace", "weaponGrace2"];
        for (var i = 0; i < weaponIdArray.length; i++) {
            fieldNames.push("repeating_weapons_" + weaponIdArray[i] + "_weaponClassification");
        }
        getAttrs(fieldNames, function (values) {
            var masteries = [values.initialMastery, values.attackTypeMastery, values.attackTypeMastery2];
            var attrsToSet = {};
            for (var i = 0; i < weaponIdArray.length; i++) {
                var weaponClassification = values["repeating_weapons_" + weaponIdArray[i] + "_weaponClassification"];
                var weaponGraceMod1 = weaponClassification == values.weaponGrace && masteries.indexOf(values.weaponGrace) > -1 ? 1 : 0;
                var weaponGraceMod2 = weaponClassification == values.weaponGrace2 && masteries.indexOf(values.weaponGrace2) > -1 ? 1 : 0;
                var weaponGraceModId = "repeating_weapons_" + weaponIdArray[i] + "_weaponGraceMod";
                attrsToSet[weaponGraceModId] = weaponGraceMod1 + weaponGraceMod2;
            }
            setAttrs(attrsToSet);
        });
    });
});

on("change:fumble", function () {
    getAttrs(["fumble", "concentrationFumble"], function (values) {
        setAttrs({
            showFumbleConcentration: parseInt(values.fumble) > 0 ? 1 : 0,
            concentrationFumble: parseInt(values.fumble) > 0 ? parseInt(values.concentrationFumble) : 0,
        });
    });
});

on("change:concentrationMP change:concentrationFumble change:type1 change:type2", function () {
    getAttrs(["concentrationMP", "concentrationFumble", "type1", "type2"], function (values) {
        var applyConcentration = parseInt(values.concentrationMP) + parseInt(values.concentrationFumble) > 0 ? true : false;
        setAttrs({
            concentrationBonus: applyConcentration
                ? parseInt(values.concentrationMP) + parseInt(values.concentrationFumble) + (values.type1 == "Technical" ? 1 : 0) + (values.type2 == "Technical" ? 1 : 0)
                : 0,
        });
    });
});

on("change:repeating_weapons:weaponSize change:repeating_armor:armorSize remove:repeating_weapons remove:repeating_armor", function () {
    var fieldNames = [];
    getSectionIDs("repeating_weapons", function (weaponIdArray) {
        for (var i = 0; i < weaponIdArray.length; i++) {
            console.log("pushing " + "repeating_weapons_" + weaponIdArray[i] + "_weaponSize");
            fieldNames.push("repeating_weapons_" + weaponIdArray[i] + "_weaponSize");
        }
        getSectionIDs("repeating_armor", function (armorIdArray) {
            for (var i = 0; i < armorIdArray.length; i++) {
                console.log("pushing " + "repeating_armor_" + armorIdArray[i] + "_armorSize");
                fieldNames.push("repeating_armor_" + armorIdArray[i] + "_armorSize");
            }
            var totalBurden = 0;
            console.log("burden starts at 0");
            getAttrs(fieldNames, function (values) {
                for (var key in values) {
                    totalBurden += parseInt(values[key]);
                    console.log("burden is now" + totalBurden + " because " + parseInt(values[key]) + " was added to it");
                }
                setAttrs({
                    weaponCapacity: totalBurden,
                });
            });
        });
    });
});

on("change:weaponCapacity change:weaponCapacity_max", function () {
    getAttrs(["weaponCapacity", "weaponCapacity_max"], function (values) {
        setAttrs({
            overEncumbered: parseInt(values.weaponCapacity) > parseInt(values.weaponCapacity_max) ? 1 : 0,
        });
    });
});

on("change:species change:currentSeason", function () {
    getAttrs(["species", "currentSeason"], function (values) {
        console.log(values.species);
        setAttrs({
            speciesConditionMod: values.species == "Koneko Goblin" && values.currentSeason == "Spring" ? 1 : 0,
            speciesInitiativeMod: values.species == "Koneko Goblin" && values.currentSeason == "Spring" ? 1 : 0,
        });
    });
});

on("change:headerColorSelect", function (event) {
    getAttrs(["headerColorSelect", "headerBgColor"], function (values) {
        setAttrs({
            headerBgColor: values.headerColorSelect,
        });
    });
});

on("change:mainBgColorSelect", function (event) {
    getAttrs(["mainBgColorSelect", "mainBgColor"], function (values) {
        setAttrs({
            mainBgColor: values.mainBgColorSelect,
        });
    });
});

on("change:iconBgColorSelect", function (event) {
    getAttrs(["iconBgColorSelect", "iconBgColor"], function (values) {
        setAttrs({
            iconBgColor: values.iconBgColorSelect,
        });
    });
});

on("change:radioBgColorSelect", function (event) {
    getAttrs(["radioBgColorSelect", "radioBgColor"], function (values) {
        setAttrs({
            radioBgColor: values.radioBgColorSelect,
        });
    });
});

on("change:level", function (event) {
    getAttrs(["level", "benedictionSlots"], function (values) {
        setAttrs({
            benedictionSlots: parseInt(values.level) - 1,
        });
    });
});

on("change:repeating_skills:skillNameA change:repeating_skills:skillDie1A change:repeating_skills:skillDie2A", function (event) {
    updateRepeatingSkill("A");
});

on("change:repeating_skills:skillNameB change:repeating_skills:skillDie1B change:repeating_skills:skillDie2B", function (event) {
    updateRepeatingSkill("B");
});

on("sheet:opened", () => {
    getAttrs(["npc_switch"], (v) => {
        if (v.npc_switch == "on") {
            setAttrs({
                npc_switch: 3,
            });
        } else if (parseInt(v.npc_switch) == 0) {
            setAttrs({
                npc_switch: 1,
            });
        }
    });
});

on("sheet:opened", () => {
    getAttrs(["character_name", "safeCharacterName"], (v) => {
        encodedName = htmlEncodeString(v.character_name);
        if (encodedName != v.safeCharacterName) {
            setAttrs({
                safeCharacterName: encodedName,
            });
        }
    });
});
