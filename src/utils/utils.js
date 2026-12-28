export const createBookImage = (book) => {
    const img = document.createElement("img");

    img.src = book.cover_i
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}.jpg`
        : "./assets/book-placeholder.jpg";

    img.alt = book.title
        ? `Обложка: ${book.title}`
        : "Обложка книги";

    img.loading = "lazy";

    img.addEventListener("error", () => {
        img.src = "./assets/book-placeholder.jpg";
    }, { once: true });

    return img;
};

export const isFavoriteBook = (book, favorites) => {
    return favorites.some(favorite => favorite.key === book.key);
};
