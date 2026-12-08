// Récupération des éléments HTML
const gallery = document.querySelector(".gallery");
const filters = document.querySelector(".filters");
const token = localStorage.getItem("token");

let works = [];

// Récupération des éléments HTML de la modale
const modalGalleryGrid = document.querySelector(".modal-gallery-grid");
const modalGallery = document.querySelector("#modal-gallery");
const modalForm = document.querySelector("#modal-form");
const modal = document.querySelector("#modal");

// Récupération des éléments HTML du formulaire d'ajout de projet
const addPhotoForm = document.querySelector("#add-photo-form");
const photoFile = document.querySelector("#photo-file");
const photoTitle = document.querySelector("#photo-title");
const photoCategory = document.querySelector("#photo-category");
const submitButton = addPhotoForm.querySelector('button[type="submit"]');
const uploadIcon = document.querySelector(".upload-icon");
const uploadArea = document.querySelector(".upload-area");
const removePhotoButton = document.querySelector(".remove-photo");
const formError = document.querySelector("#form-error");

// Détecter la sélection d'une image et afficher son aperçu
photoFile.addEventListener("change", () => {
  const maxFileSize = 4 * 1024 * 1024;
  const imageFile = photoFile.files[0];
  if (imageFile && imageFile.size > maxFileSize) {
    alert("La photo ne doit pas dépasser 4 Mo.");
    photoFile.value = "";
    return;
  }
  if (imageFile) {
    const imageUrl = URL.createObjectURL(imageFile);

    uploadIcon.src = imageUrl;
    uploadArea.classList.add("has-preview");

    removePhotoButton.hidden = false;
  }
});
removePhotoButton.addEventListener("click", () => {
  photoFile.value = "";
  uploadIcon.src = "assets/icons/icon-image.svg";
  uploadArea.classList.remove("has-preview");
  removePhotoButton.hidden = true;
  checkFormValidity();
});

function checkFormValidity() {
  const hasImage = photoFile.files.length > 0;
  const hasTitle = photoTitle.value.trim() !== "";
  const hasCategory = photoCategory.value !== "";

  const isFormValid = hasImage && hasTitle && hasCategory;

  submitButton.disabled = !isFormValid;
  formError.hidden = isFormValid;
}

photoFile.addEventListener("change", checkFormValidity);
photoTitle.addEventListener("input", checkFormValidity);
photoCategory.addEventListener("change", checkFormValidity);

addPhotoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  
  const formData = new FormData();
  
  formData.append("title", photoTitle.value);
  formData.append("category", photoCategory.value);
  formData.append("image", photoFile.files[0]);
  
  fetch("http://localhost:5678/api/works", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Erreur lors de l'ajout du projet");
      }
      return response.json();
    })
    .then((newWork) => {
      addPhotoForm.reset();
      uploadIcon.src = "assets/icons/icon-image.svg";
      uploadArea.classList.remove("has-preview");
      works.push(newWork);

      const figure = document.createElement("figure");
      figure.dataset.id = newWork.id;
      const img = document.createElement("img");
      const figcaption = document.createElement("figcaption");

      img.src = newWork.imageUrl;
      img.alt = newWork.title;
      figcaption.textContent = newWork.title;

      figure.appendChild(img);
      figure.appendChild(figcaption);

      gallery.appendChild(figure);

      const modalFigure = document.createElement("figure");
      const modalImg = document.createElement("img");
      const deleteButton = document.createElement("button");
      const deleteIcon = document.createElement("img");

      modalImg.src = newWork.imageUrl;
      modalImg.alt = newWork.title;

      deleteIcon.src = "assets/icons/trash-icon.svg";
      deleteIcon.alt = "Supprimer";

      deleteButton.appendChild(deleteIcon);

      deleteButton.addEventListener("click", () => {
        fetch(`http://localhost:5678/api/works/${newWork.id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then((response) => {
            if (response.ok) {
              modalFigure.remove();
              gallery.querySelector(`[data-id="${newWork.id}"]`).remove();
              works = works.filter((work) => work.id !== newWork.id);
            } else {
              console.error("Erreur lors de la suppression :", response.status);
            }
          })
          .catch((error) => {
            console.error("Erreur réseau :", error);
          });
      });
      modalFigure.appendChild(modalImg);
      modalFigure.appendChild(deleteButton);

      modalGalleryGrid.appendChild(modalFigure);
      modal.hidden = true;
    })
    .catch((error) => {
      console.error("Erreur :", error);
    });
});

// Fermeture des modales et navigation entre la galerie et le formulaire
function resetAddPhotoForm() {
  addPhotoForm.reset();
  uploadIcon.src = "assets/icons/icon-image.svg";
  uploadArea.classList.remove("has-preview");
  checkFormValidity();
  formError.hidden = true;
}
const closeModal = document.querySelector("#close-modal");
closeModal.addEventListener("click", () => {
  modal.hidden = true;
});
const closeModalForm = document.querySelector("#close-modal-form");
closeModalForm.addEventListener("click", () => {
  resetAddPhotoForm();
  modal.hidden = true;
});

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    resetAddPhotoForm();
    modal.hidden = true;
  }
});

const addPhotoButton = document.querySelector("#add-photo-button");

addPhotoButton.addEventListener("click", () => {
  modalGallery.hidden = true;
  modalForm.hidden = false;
});

const backToGallery = document.querySelector("#back-to-gallery");

backToGallery.addEventListener("click", () => {
  resetAddPhotoForm();
  modalForm.hidden = true;
  modalGallery.hidden = false;
});

// Gestion de la connexion
if (token) {
  const editMode = document.querySelector("#edit-mode");
  editMode.style.display = "flex";
  
  filters.style.display = "none";
  
  const editLink = document.querySelector("#edit-link");
  editLink.style.display = "inline-flex";
  
  editLink.addEventListener("click", (event) => {
    event.preventDefault();

    modal.hidden = false;
    modalGallery.hidden = false;
    modalForm.hidden = true;
  });
  
  const loginLink = document.querySelector("#login-link");
  loginLink.textContent = "logout";
  
  loginLink.addEventListener("click", (event) => {
    event.preventDefault();

    localStorage.removeItem("token");

    window.location.href = "index.html";
  });
}

// Affichage des projets et filtres
const buttonAll = document.createElement("button");

buttonAll.textContent = "Tous";
buttonAll.classList.add("all");

filters.appendChild(buttonAll);

buttonAll.classList.add("active");

buttonAll.addEventListener("click", () => {
  filters.querySelectorAll("button").forEach((button) => {
    button.classList.remove("active");
  });
  
  buttonAll.classList.add("active");
  
  gallery.innerHTML = "";
  
  works.forEach((work) => {
    const figure = document.createElement("figure");
    const img = document.createElement("img");
    const figcaption = document.createElement("figcaption");
    
    img.src = work.imageUrl;
    img.alt = work.title;
    figcaption.textContent = work.title;
    
    figure.appendChild(img);
    figure.appendChild(figcaption);
    
    gallery.appendChild(figure);
  });
});

// Récupération des catégories depuis l'API
fetch("http://localhost:5678/api/categories")
  .then((response) => response.json())
  .then((categories) => {
    categories.forEach((category) => {
      // Création dynamique des boutons de filtres
      const button = document.createElement("button");

      button.textContent = category.name;
      button.dataset.categoryId = category.id;
      
      button.addEventListener("click", (event) => {
        filters.querySelectorAll("button").forEach((button) => {
          button.classList.remove("active");
        });
        
        button.classList.add("active");
        
        const categoryId = event.target.dataset.categoryId;
        
        const filteredWorks = works.filter(
          (work) => work.categoryId == categoryId,
        );
        
        gallery.innerHTML = "";
        
        filteredWorks.forEach((work) => {
          const figure = document.createElement("figure");
          const img = document.createElement("img");
          const figcaption = document.createElement("figcaption");

          img.src = work.imageUrl;
          img.alt = work.title;
          figcaption.textContent = work.title;

          figure.appendChild(img);
          figure.appendChild(figcaption);

          gallery.appendChild(figure);
        });
      });
      
      filters.appendChild(button);
      
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.name;
      photoCategory.appendChild(option);
    });
  });

// Récupération des projets depuis l'API
fetch("http://localhost:5678/api/works")
  .then((response) => response.json())
  .then((data) => {
    works = data;

    // Affichage dynamique des projets dans la galerie
    works.forEach((work) => {
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      const figcaption = document.createElement("figcaption");

      img.src = work.imageUrl;
      figure.dataset.id = work.id;

      img.alt = work.title;
      figcaption.textContent = work.title;

      figure.appendChild(img);
      figure.appendChild(figcaption);

      gallery.appendChild(figure);
    });

    // Affichage des projets dans la modale avec le bouton supprimer
    works.forEach((work) => {
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      const deleteButton = document.createElement("button");
      const deleteIcon = document.createElement("img");
      
      figure.dataset.id = work.id;
      
      img.src = work.imageUrl;
      img.alt = work.title;
      
      deleteIcon.src = "assets/icons/trash-icon.svg";
      deleteIcon.alt = "Supprimer";
      
      deleteButton.appendChild(deleteIcon);
      
      deleteButton.addEventListener("click", () => {
        
        fetch(`http://localhost:5678/api/works/${work.id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then((response) => {
            if (response.ok) {
              figure.remove();
              gallery.querySelector(`[data-id="${work.id}"]`).remove();
            } else {
              console.error("Erreur lors de la suppression :", response.status);
            }
          })
          .catch((error) => {
            console.error("Erreur réseau :", error);
          });
      });

      figure.appendChild(img);
      figure.appendChild(deleteButton);
      
      modalGalleryGrid.appendChild(figure);
    });
  });