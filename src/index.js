import {createBookImage, isFavoriteBook} from "./utils/utils"
import "./styles/reset.css";
import "./styles/style.css";
import "./theme";

const searchButton = document.querySelector(".search-form__button");
const searchInput = document.querySelector(".search-form__input")
const container = document.querySelector(".book-catalog");
const favoriteContent = document.querySelector(".favorites__content")
const favoriteCount = document.querySelector(".favorites__count")
const loader = document.querySelector(".loader");
const message = document.createElement("p");
const getFavoriteBooks = () => JSON.parse(localStorage.getItem("favoriteBooks")) || [];

searchButton.addEventListener('click', async (event) => {
    event.preventDefault();

    if(searchInput.value) {
        let searchQueries = searchInput.value;

        loader.classList.remove("hidden");
        container.replaceChildren();

        try {
            const response =
                await fetch(`https://openlibrary.org/search.json?q=${searchQueries.replace(" ", "+")}`);

            if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

            const { docs: books } = await response.json();

            container.replaceChildren();

            if(!books.length) {
                container.textContent = "There are no books with such keywords.";
                container.classList.add("message");
            }

            books.forEach(book => {
                console.log(book)
                const card = document.createElement("div");
                card.classList.add("book-card");
                card.dataset.bookKey = book.key;

                const cardContent = document.createElement("div");
                cardContent.classList.add("book-card__content");

                const likeButton = document.createElement("div");
                likeButton.classList.add("book-card__like-btn")

                const favorites = getFavoriteBooks();

                if (isFavoriteBook(book, favorites)) {
                    likeButton.classList.add("active");
                }

                const img = createBookImage(book);

                img.addEventListener("error", () => {
                    img.src = "./assets/book-placeholder.jpg";
                }, { once: true });

                likeButton.addEventListener('click', (event) => {
                    console.log(likeButton)
                    toggleFavorite(book, likeButton);
                })

                const title = document.createElement("h4");
                title.classList.add("book-title");
                title.textContent = book.title || "Untitled";

                const author = document.createElement("p");
                author.textContent = book.author_name?.join(", ") || "Author unknown";

                const year = document.createElement("p");
                year.textContent = book.first_publish_year || "Unknown";

                cardContent.append(title, author, year)
                card.append(img, likeButton, cardContent);

                container.append(card);
            })
        } catch (error) {
            container.textContent = "Failed to load books. Please try again.";
            message.classList.add("message");

            container.replaceChildren(message);
        } finally {
            loader.classList.add("hidden");
        }
    } else {
        message.textContent = "The field cannot be empty; please enter a keyword.";
        message.classList.add("message");

        container.replaceChildren(message);
    }
});

const renderFavoriteBooks = () => {
    const favorites = getFavoriteBooks();

    favoriteContent.replaceChildren();

    if (favorites.length === 0) {
        favoriteCount.textContent = "0 books saved";

        favoriteContent.textContent = "No favorites yet";
        return;
    }

    favoriteCount.textContent = `${favorites.length} books saved`;

    favorites.forEach(book => {
        const card = document.createElement("div");
        card.classList.add("favorite-book");

        const title = document.createElement("h3");
        title.textContent = book.title;
        const author = document.createElement("div");
        author.textContent = book.author_name;
        const year = document.createElement("div");
        year.textContent = book.first_publish_year;

        const infoContainer = document.createElement("div");

        const bookImage = createBookImage(book);

        const likeBtn = document.createElement("img");
        likeBtn.src = "./assets/red-heart.svg";
        likeBtn.classList.add("heart-img");

        infoContainer.append(title, author, year, likeBtn)
        card.append(bookImage)
        card.append(infoContainer);
        favoriteContent.append(card);


        likeBtn.addEventListener("click", () => {
            toggleFavorite(book, likeBtn);
        })
    });
}
const toggleFavorite = (book) => {
    if (!book.key) {
        console.error("The book lacks a unique ID:", book);
        return;
    }

    const favorites = getFavoriteBooks();

    const isFavorite = isFavoriteBook(book, favorites);

    const updatedFavorites = isFavorite
        ? favorites.filter(favorite => favorite.key !== book.key)
        : [...favorites, book];

    localStorage.setItem(
        "favoriteBooks",
        JSON.stringify(updatedFavorites)
    );

    document.querySelectorAll(".book-card").forEach(card => {
        if (card.dataset.bookKey === book.key) {
            card.querySelector(".book-card__like-btn")
                ?.classList.toggle("active", !isFavorite);
        }
    });

    renderFavoriteBooks();
}

renderFavoriteBooks();
