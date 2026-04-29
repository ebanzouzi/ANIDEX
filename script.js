const storage_key = "lastAnime"

let container = document.querySelector(".container");
const loader = document.querySelector("#loader");

const trailerContainer = document.querySelector(".container-videoYoutube");

async function getAnime(finalAnime) {
  // lancer le loader
  loader.classList.remove("hidden");
  container.innerHTML = "";

  try {
    let url = `https://api.jikan.moe/v4/anime?q=${finalAnime}`;
    let response = await fetch(url);
    let datas = await response.json();
    let results = datas.data[0];
    // let exactAnime = results.find((anime) => anime.title.toLowerCase() === searchInput.value);
    // let fallbackAnime = results.find((anime) =>
    //   anime.title.toLowerCase().includes(searchInput.value),
    // );
    // let finalAnime = exactAnime || fallbackAnime;
    // console.log(finalAnime);
    if (results) {

      localStorage.setItem(storage_key, JSON.stringify({
        title: results.title,
        image: results?.images?.jpg?.large_image_url,
        id: results.mal_id 
      }))
      container.innerHTML = `
  <!-- Partie gauche du container -->
      <div class="left-container">
        <!-- container de l'image -->
        <div class="image">
          <img
            src="${results?.images?.jpg?.large_image_url}"
            alt="image de l'animé"
          />
        </div>
        <!-- en dessous de l'image : les deux boutons -->
        <div class="image-bottom">
          <div class="btn-p">
            <button class="btn-primary">
              <i class="fa-solid fa-video"></i>Voir Trailer
            </button>
          </div>
          <div class="btn-s">
            <button class="btn-secondary">
              <i class="fa-solid fa-plus"></i>Ma liste
            </button>
          </div>
        </div>
      </div>

      <!-- Partie droite du container -->
      <div class="right-container">
        <h1 class="title">${results.title}</h1>
        <p class="japanese-title">${results.title_japanese}</p>
        <div class="first-details">
          <p class="year">${results.year}</p>
          <p>°</p>
          <p class="screen">${results.type}</p>
          <p>°</p>
          <p class="duration">${results.duration}</p>
          <p>°</p>
          <div class="page">${results.popularity}</div>
        </div>

        <div class="genre">
          <p>${results?.genres[0]?.name}</p>
          <p>${results?.genres[1]?.name}</p>
          <p>${results?.demographics[0]?.name}</p>
        </div>

        <div class="second-details">
          <div class="rating">
            <div class="rating-note">
              <i class="fa-solid fa-star"></i>
              <p class="note">${results.score}<small>/10</small></p>
            </div>
            <p class="evaluation">${results.scored_by} avis</p>
          </div>

          <div class="border-left"></div>

          <div class="avance">
            <p class="saison">Rank</p>
            <p class="statut-saison">#${results.rank}</p>
          </div>

          <div class="border-right"></div>

          <div class="famouss">
            <p class="pourcentage-famous">${results.favorites}</p>
            <p>favoris</p>
          </div>
        </div>

        <div class="synopsis-container">
          <p class="synopsis">
          ${results.synopsis}
          </p>
        </div>
        

        <div class="mini-footer">
          <div class="footer-content">
            <div class="foot1">
              <i class="fa-solid fa-video"></i>
              <p>Trailer</p>
            </div>
            <div class="foot1">
              <i class="fa-solid fa-circle-info"></i>
              <p>Plus d'infos</p>
            </div>
          </div>

          <div class="divide"></div>

          <div class="right-footer-content">
            <div class="right foot1">
              <p>Studio</p>
              <p>Ep</p>
              <p>Statut</p>
            </div>

            <div class="right foot1">
              <p class="studio">${results.studios[0].name}</p>
              <p class="nbre-episodes">${results.episodes}</p>
              <p class="statut">${results.status}</p>
            </div>
          </div>
        </div>
      </div>
`;
      // return results;

      const trailer = document.querySelector(".btn-primary");
      trailer.addEventListener("click", () => {
        trailerContainer.classList.remove("hidden");
        trailerContainer.innerHTML = "";

        const trailerUrl = results?.trailer?.embed_url;

        if (!trailerUrl || !trailerUrl.includes("youtube")) {
          trailerContainer.innerHTML = `
      <h2 style="color:white; text-align:center;">
        Pas de trailer disponible
      </h2>
      <i class="fa-solid fa-x" id="closeYtVideo"></i>
    `;
          trailerContainer.addEventListener("click", () => {
            trailerContainer.innerHTML = ""
            trailerContainer.classList.add("hidden")
          })
          return;
        }

        trailerContainer.innerHTML = `
    <iframe 
      src="${trailerUrl}" 
      frameborder="0" 
      class="trailer" 
      allowfullscreen>
    </iframe>
    <i class="fa-solid fa-x" id="closeYtVideo"></i>
  `;
        const removeVideoYt = document.querySelector("#closeYtVideo");
        removeVideoYt.addEventListener("click", () => {
          trailerContainer.innerHTML = ""
          trailerContainer.classList.add("hidden");
        });

        // const removeVideoYt = document.querySelector("#closeYtVideo");
        // trailerContainer.addEventListener("click", (e) => {
        //   if (e.target.classList.contains("fa-x")) {
        //     trailerContainer.classList.add("hidden");
        //     trailerContainer.innerHTML = "";
        //   }
        // });
      });
    }
  } catch (error) {
    console.log(error);
    container.innerHTML = `<h3 class="msg">Erreur</h3>`;
  } finally {
    loader.classList.add("hidden");
  }
}

const searchBtn = document.querySelector("#icon-search");
const searchInput = document.querySelector("#search-btn");
const suggestionBox = document.querySelector("#suggestion");

// Variable pour éviter trop de requêtes (debounce)
let timeout;

// quand tu l'utilisateur tape
searchInput.addEventListener("input", () => {
  // On recupère la valeur
  let query = searchInput.value.trim();

  // si il n'ya pas de valeurs, pas de suggestions
  if (query.length === 0) {
    suggestionBox.innerHTML = "";
    return;
  }

  // On annule l'ancien délai
  clearTimeout(timeout);

  // on attends 300ms avant de lancer le fetch
  timeout = setTimeout(() => {
    // On encode pour gérer les espaces
    const encodeQuery = encodeURIComponent(query);

    // on appelle l'API jikan
    fetch(`https://api.jikan.moe/v4/anime?q=${encodeQuery}&limit=5`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Erreur API");
        }
        return res.json();
      })
      .then((data) => {
        // On vérifie que data.data existe
        const results = data.data;

        // S'il n'ya pas de résultats
        if (!results || results.length === 0) {
          suggestionBox.innerHTML = "<p>Aucun résultat</p>";
          return;
        }

        // on construit le html
        suggestionBox.innerHTML = results
          .map((anime) => {
            // Sécurisation des données
            const title = anime.title || "Sans titre";
            return `<div class="suggestion-item">${title}</div>`;
          })
          .join("");

        // ajouter des évnènements au clic
        const items = document.querySelectorAll(".suggestion-item");
        items.forEach((item, index) => {
          item.addEventListener("click", async () => {
            // On récupère l'animé correspondant
            const selectedAnime = results[index];

            // on remplit l'input du bon titre
            searchInput.value = selectedAnime.title;

            // on vide les suggestions
            suggestionBox.innerHTML = "";

            // lancer directement la recherche
            getAnime(selectedAnime.title);

            // let resultats = await getAnime(selectedAnime);
            // console.log(resultats);
          });
        });
      })
      .catch((err) => {
        console.log("erreur : ", err);
      });
  }, 300);
});

searchBtn.addEventListener("click", () => {
  getAnime(searchInput.value);
});

const removeInput = document.querySelector("#remove-footer");
removeInput.addEventListener("click", () => {
  searchInput.value = "";
  suggestionBox.innerHTML = "";
});

window.addEventListener("load", () => {
  loader.classList.add("hidden");

  const savedAnime = localStorage.getItem(storage_key) 

  if (savedAnime) {
    const anime = JSON.parse(savedAnime)

    // relancer automatiquement l'affichage 
    getAnime(anime.title)
  }
});
