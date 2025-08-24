function getRecommendation() {
  const mood = document.getElementById("moodSelector").value;
  const output = document.getElementById("recommendation");

  const recommendations = {
    happy: [
      "The Rosie Project by Graeme Simsion",
      "Eleanor Oliphant Is Completely Fine by Gail Honeyman",
      "The Alchemist by Paulo Coelho",
      "The Hundred-Year-Old Man Who Climbed Out the Window and Disappeared by Jonas Jonasson",
      "Good Omens by Neil Gaiman & Terry Pratchett",
      "The Hitchhiker's Guide to the Galaxy by Douglas Adams",
      "Where'd You Go, Bernadette by Maria Semple",
      "Big Magic by Elizabeth Gilbert",
      "The Secret Life of Bees by Sue Monk Kidd",
      "A Man Called Ove by Fredrik Backman",
      "The House in the Cerulean Sea by TJ Klune",
      "The Little Prince by Antoine de Saint-Exupéry"
    ],
    sad: [
      "A Man Called Ove by Fredrik Backman",
      "The Fault in Our Stars by John Green",
      "Tuesdays with Morrie by Mitch Albom",
      "The Book Thief by Markus Zusak",
      "The Perks of Being a Wallflower by Stephen Chbosky",
      "The Kite Runner by Khaled Hosseini",
      "The Lovely Bones by Alice Sebold",
      "Extremely Loud & Incredibly Close by Jonathan Safran Foer",
      "The Art of Racing in the Rain by Garth Stein",
      "The Light Between Oceans by M.L. Stedman",
      "Room by Emma Donoghue",
      "Before We Were Strangers by Renée Carlino"
    ],
    anxious: [
      "The Power of Now by Eckhart Tolle",
      "Feeling Good by David D. Burns",
      "The Untethered Soul by Michael A. Singer",
      "Atomic Habits by James Clear",
      "The Gifts of Imperfection by Brené Brown",
      "Dare by Barry McDonagh",
      "The Anxiety and Phobia Workbook by Edmund J. Bourne",
      "Radical Acceptance by Tara Brach",
      "The Four Agreements by Don Miguel Ruiz",
      "Mindfulness in Plain English by Bhante Gunaratana",
      "Wherever You Go, There You Are by Jon Kabat-Zinn",
      "Quiet by Susan Cain"
    ],
    romantic: [
      "Me Before You by Jojo Moyes",
      "The Notebook by Nicholas Sparks",
      "Pride and Prejudice by Jane Austen",
      "Outlander by Diana Gabaldon",
      "It Ends With Us by Colleen Hoover",
      "The Time Traveler's Wife by Audrey Niffenegger",
      "The Kiss Quotient by Helen Hoang",
      "The Hating Game by Sally Thorne",
      "Beach Read by Emily Henry",
      "Red, White & Royal Blue by Casey McQuiston",
      "One Day by David Nicholls",
      "The Wedding Date by Jasmine Guillory"
    ],
    angry: [
      "Anger: Wisdom for Cooling the Flames by Thich Nhat Hanh",
      "The Dance of Anger by Harriet Lerner",
      "Emotional Intelligence by Daniel Goleman",
      "The Cow in the Parking Lot by Leonard Scheff",
      "Letting Go by David R. Hawkins",
      "The Book of Forgiving by Desmond Tutu",
      "Nonviolent Communication by Marshall B. Rosenberg",
      "The Language of Emotions by Karla McLaren",
      "Don't Sweat the Small Stuff by Richard Carlson",
      "The Art of Happiness by Dalai Lama",
      "The Compassionate Mind by Paul Gilbert",
      "The Anger Trap by Les Carter"
    ],
    placement: {
      title: "📘 Placement Preparation Kit",
      author: "Multiple Authors",
      description: "Top recommended books across essential subjects for cracking placements.",
      resources: [
        { subject: "Java", book: "Head First Java by Kathy Sierra & Bert Bates" },
        { subject: "Python", book: "Python Crash Course by Eric Matthes" },
        { subject: "C++", book: "C++ Primer by Stanley B. Lippman" },
        { subject: "C", book: "Let Us C by Yashavant Kanetkar" },
        { subject: "DSA", book: "Data Structures and Algorithms Made Easy by Narasimha Karumanchi" },
        { subject: "Web Development", book: "HTML & CSS: Design and Build Websites by Jon Duckett" },
        { subject: "Database", book: "Database System Concepts by Silberschatz, Korth & Sudarshan" },
        { subject: "Aptitude", book: "Quantitative Aptitude by R.S. Aggarwal" },
        { subject: "Communication", book: "How to Win Friends and Influence People by Dale Carnegie" }
      ]
    }
  };

  if (mood === "placement") {
    const book = recommendations[mood];
    let resourceList = "<ul>";
    book.resources.forEach(item => {
      const searchQuery = encodeURIComponent(`${item.book} PDF`);
      const googleLink = `https://www.google.com/search?q=${searchQuery}`;
      const openLibraryLink = `https://openlibrary.org/search?q=${searchQuery}`;
      resourceList += `
        <li>
          <strong>${item.subject}:</strong> ${item.book}
          <br>
          🔍 <a href="${googleLink}" target="_blank">Google Books</a> | 
          <a href="${openLibraryLink}" target="_blank">Open Library</a>
        </li>
      `;
    });
    resourceList += "</ul>";

    output.innerHTML = `
      <h2>📚 ${book.title}</h2>
      <p>${book.description}</p>
      ${resourceList}
    `;
  } else if (recommendations[mood]) {
    const books = recommendations[mood];
    let bookList = "<ul>";
    books.forEach(title => {
      const searchQuery = encodeURIComponent(`${title} PDF`);
      const googleLink = `https://www.google.com/search?q=${searchQuery}`;
      const openLibraryLink = `https://openlibrary.org/search?q=${searchQuery}`;
      bookList += `
        <li>
          ${title}
          <br>
          🔍 <a href="${googleLink}" target="_blank">Google Books</a> | 
          <a href="${openLibraryLink}" target="_blank">Open Library</a>
        </li>
      `;
    });
    bookList += "</ul>";

    output.innerHTML = `
      <h2>📚 Recommended Books</h2>
      ${bookList}
    `;
  } else {
    output.innerHTML = `<p>Please select a mood to get a recommendation.</p>`;
  }
}