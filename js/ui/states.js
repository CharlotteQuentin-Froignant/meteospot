// === ETATS DE L'APPLICATION ==

import { clearMainContent } from "./clear.js";
import { getLocalDateTime } from "../utils.js";

// == Création des cartes d'état ==
// création d'une liste d'étapes numérotées (utilisé par createStateCard)
function createStepItem(step, index) {
    let stateStepItem = document.createElement("li");
    stateStepItem.className = "state-step";

    let stateStepNumber = document.createElement("span");
    stateStepNumber.className = "state-step-number";
    stateStepNumber.setAttribute("aria-hidden", "true");
    stateStepNumber.textContent = index + 1;
    stateStepItem.appendChild(stateStepNumber);

    let stateStepText = document.createElement("span");
    stateStepText.className = "state-step-text";
    stateStepText.textContent = step;
    stateStepItem.appendChild(stateStepText);

    return stateStepItem;
};


// = création de la carte =
function createStateCard(stateParameters) {
    // Créer la carte
    let stateCard = document.createElement("div");
    stateCard.className = "state-card";
    stateCard.classList.add("state-card-" + stateParameters["stateType"]);
    stateCard.setAttribute("role", stateParameters["stateRole"]);

    // icône
    let stateCardIcon = document.createElement("img");
    stateCardIcon.className = "state-icon";
    stateCardIcon.src = stateParameters["stateIcon"];
    // le titre évoque déjà l'erreur et l'icone est décorative, mettre une description alt ferait doublon
    stateCardIcon.alt = "";
    stateCard.appendChild(stateCardIcon);

    // titre
    let stateCardTitle = document.createElement("h2");
    stateCardTitle.className = "state-card-title";
    stateCardTitle.textContent = stateParameters["stateTitle"];
    stateCard.appendChild(stateCardTitle);

    // message
    let stateCardText = document.createElement("p");
    stateCardText.className = "state-card-text";
    stateCardText.textContent = stateParameters["stateText"];
    stateCard.appendChild(stateCardText);

    // création d'une liste d'étapes numérotées, uniquement si stateSteps est présent
    if (stateParameters["stateSteps"]) {
        let stateStepsList = document.createElement("ol");
        stateStepsList.className = "state-steps";
        for (let i = 0; i < stateParameters["stateSteps"].length; i++) {
            stateStepsList.appendChild(createStepItem(stateParameters["stateSteps"][i], i));
        };
        stateCard.appendChild(stateStepsList);
    };

    // paragraphe secondaire optionnel (ex: note en bas de carte), uniquement si stateNote est présent
    if (stateParameters["stateNote"]) {
        let stateCardNote = document.createElement("p");
        stateCardNote.className = "state-card-note";
        stateCardNote.textContent = stateParameters["stateNote"];
        stateCard.appendChild(stateCardNote);
    };

    // création d'un bouton uniquement si stateButtonText est présent
    if (stateParameters["stateButtonText"]) {
        let stateCardButton = document.createElement("button");
        stateCardButton.className = "state-button";
        stateCardButton.textContent = stateParameters["stateButtonText"];
        stateCard.appendChild(stateCardButton);
    };
    return stateCard;
};


// == Etat : API Indisponible ==
export function downAPI (lastData, onRetry) {
    // Supprimer les cartes d'états et de météo déjà présentes
    clearMainContent();

    // Créer la carte d'état
    // l'icône doit être préchargée dans index.html car son affichage est bloqué lors des échecs requêtes
    let stateParameters = {
        "stateType" : "error",
        "stateRole" : "alert",
        "stateIcon" : "assets/icons/static/unavailable.svg",
        "stateTitle" : "Météo indisponible",
        "stateText" : "Impossible de récupérer les données météo pour le moment. Vérifiez votre connexion, puis réessayez.",
        "stateButtonText" : "Réessayer",
    };

    let stateCard = createStateCard(stateParameters);

    // Relancer la dernière requête au clic et désactiver le bouton
    const API_BUTTON = stateCard.querySelector(".state-button");
    API_BUTTON.addEventListener("click", () => {
        API_BUTTON.disabled = true;
        onRetry();
    });

    // Obtenir et afficher les dernières données connues
    if (lastData !== null) {
        let apiLastData = document.createElement("div");
        apiLastData.className = "api-last-data";
        stateCard.appendChild(apiLastData);

        let apiLastText = document.createElement("span");
        apiLastText.className = "api-last-text";
        apiLastText.textContent = "Dernière donnée connue: ";
        apiLastData.appendChild(apiLastText);

        let apiLastCity = document.createElement("span");
        apiLastCity.className = "api-last-city";
        apiLastCity.textContent = lastData["city"] +", ";
        apiLastData.appendChild(apiLastCity);

        let apiLastTemp = document.createElement("span");
        apiLastTemp.className = "api-last-temp";
        apiLastTemp.textContent = Math.round(lastData["temp"]) + "°C ";
        apiLastData.appendChild(apiLastTemp);

        let apiLastTime = document.createElement("span");
        apiLastTime.className = "api-last-time";
        let localTime = getLocalDateTime(lastData["dt"], lastData["timezoneOffset"]);
        apiLastTime.textContent = "à " + localTime["time"];
        apiLastData.appendChild(apiLastTime);
    };

    // Insertion de la carte d'état
    let target = document.querySelector(".current-weather");
    target.appendChild(stateCard);
};


// == Etat : Bienvenue (prompt) ==
export function renderWelcomeCard(onActivate) {
    // vider le contenu existant
    clearMainContent();

    // paramètres pour la création de la carte d'état bienvenue
    let stateParameters = {
        "stateType" : "info",
        "stateRole" : "status",
        "stateIcon" : "assets/icons/static/geolocation-off.svg",
        "stateTitle" : "Bienvenue",
        "stateText" : "Autorisez la localisation pour voir la météo de votre ville, ou recherchez-en une pour commencer.",
        "stateButtonText" : "Autoriser la localisation",
    };

    let welcomeCard = createStateCard(stateParameters);

    // Ouvrir la fenêtre des permission du navigateur au clic
    // le bouton est désactivé pendant la localisation pour montrer que le clic est pris en compte
    // si la localisation échoue, la carte est recréée avec un bouton actif
    const PERMISSION_BUTTON = welcomeCard.querySelector(".state-button");
    PERMISSION_BUTTON.addEventListener("click", (event) =>{
        event.preventDefault();
        PERMISSION_BUTTON.disabled = true;
        PERMISSION_BUTTON.textContent = "Localisation en cours ...";
        onActivate();
    });

    // Insertion de la carte d'état
    let target = document.querySelector(".current-weather");
    target.appendChild(welcomeCard);
};


// == Etat : Localisation bloquée (denied) ==
export function renderBlockedCard(onRetry) {
    // vider le contenu existant
    clearMainContent();

    // paramètres pour la création de la carte localisation bloquée
    let stateParameters = {
        "stateType" : "info",
        "stateRole" : "status",
        "stateIcon" : "assets/icons/static/geolocation-off.svg",
        "stateTitle" : "Localisation désactivée",
        "stateText" : "Votre navigateur n'a pas accès à votre position. Pour la réactiver :",
        "stateSteps" : [
            "Activez la localisation dans les réglages de votre appareil.",
            "Réinitialisez les autorisations de MétéoSpot dans les paramètres de votre navigateur.",
        ],
        "stateNote" : "Si vous ne souhaitez pas utiliser votre position, vous pouvez utiliser la barre de recherche.",
        "stateButtonText" : "C'est fait, réessayer",
    };

    let blockedCard = createStateCard(stateParameters);

    // relance la demande de géolocalisation au clic (onRetry = loadGeolocation)
    // le bouton est désactivé pendant la localisation pour montrer que le clic est pris en compte
    // si la localisation échoue, la carte est recréée avec un bouton actif
    // si l'utilisateur a bien réactivé la permission entre-temps, la météo de sa position s'affiche directement
    const RETRY_BUTTON = blockedCard.querySelector(".state-button");
    RETRY_BUTTON.addEventListener("click", () => {
        RETRY_BUTTON.disabled = true;
        RETRY_BUTTON.textContent = "Localisation en cours ...";
        onRetry();
    });

    // Insertion de la carte d'état
    let target = document.querySelector(".current-weather");
    target.appendChild(blockedCard);
};


// == Etat : En cours de chargement (squelette) ==
export function renderLoadingSkeleton() {
    clearMainContent();

    let target = document.querySelector(".current-weather");

    let skeletonWrapper = document.createElement("div");
    skeletonWrapper.className = "loading-skeleton";
    target.appendChild(skeletonWrapper);

    let statusText = document.createElement("p");
    statusText.className = "loading-text";
    statusText.setAttribute("role", "status");
    statusText.textContent = "Chargement en cours, la météo s'affiche dans un instant ...";
    skeletonWrapper.appendChild(statusText);

    let weatherCard = document.createElement("div");
    weatherCard.className = "weather-card";
    weatherCard.setAttribute("aria-busy", "true");
    skeletonWrapper.appendChild(weatherCard);

    let mainInfos = document.createElement("div");
    mainInfos.className = "main-infos";
    weatherCard.appendChild(mainInfos);

    let skCity = document.createElement("div");
    skCity.className = "sk sk-city";
    mainInfos.appendChild(skCity);

    let skTemp = document.createElement("div");
    skTemp.className = "sk sk-temp";
    mainInfos.appendChild(skTemp);

    let skText = document.createElement("div");
    skText.className = "sk sk-text";
    mainInfos.appendChild(skText);

    let skIcon = document.createElement("div");
    skIcon.className = "sk sk-icon";
    mainInfos.appendChild(skIcon);

    let secondaryInfos = document.createElement("div");
    secondaryInfos.className = "secondary-infos";
    weatherCard.appendChild(secondaryInfos);

    for (let i = 0; i < 3; i++) {
        let skValue = document.createElement("div");
        skValue.className = "sk sk-secondary-value";
        secondaryInfos.appendChild(skValue);
    };

    // == Squelette section des heures à venir ==
    let hourlySkeleton = document.createElement("div");
    hourlySkeleton.className = "hourly-curve";
    skeletonWrapper.appendChild(hourlySkeleton);

    let skTitle = document.createElement("div");
    skTitle.className = "sk sk-section-title";
    hourlySkeleton.appendChild(skTitle);

    let skCurve = document.createElement("div");
    skCurve.className = "sk sk-curve-area";
    hourlySkeleton.appendChild(skCurve);
};