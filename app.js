// CST3144 Serena's Skill Studio - Front-End (Vue.js 3)
// Student: M00872915

// Address of my Express server on render.com
const API_URL = "https://m00872915-after-school.onrender.com";

const app = Vue.createApp({
  data() {
    return {
      lessons: [],        // lessons received from the server
      teachers: [],       // teachers received from the server
      cart: [],           // one entry per space added to the cart
      showCart: false,    // false = lessons page, true = cart page
      sortBy: "topic",    // topic, location, price or space
      sortOrder: "asc",   // asc or desc
      searchText: "",
      selectedTeacher: "",
      name: "",
      phone: "",
      orderMessage: "",
      errorMessage: "",
      loading: false,
    };
  },

  // created() runs as soon as the app starts
  created() {
    this.getLessons();
    this.getTeachers();
  },

  computed: {
    // Name must be letters only (spaces allowed between names, e.g. "Serena Ndibe")
    nameValid() {
      return /^[A-Za-z]+( [A-Za-z]+)*$/.test(this.name.trim());
    },
    // Phone must be numbers only
    phoneValid() {
      return /^[0-9]+$/.test(this.phone.trim());
    },
    cartTotal() {
      return this.cart.reduce((total, item) => total + item.price, 0);
    },
    // Returns a sorted COPY of the lessons, based on sortBy and sortOrder
    sortedLessons() {
      const list = [...this.lessons];
      const direction = this.sortOrder === "asc" ? 1 : -1;

      list.sort((a, b) => {
        let valueA, valueB;
        if (this.sortBy === "space") {
          valueA = this.spacesLeft(a); // sort by spaces actually left
          valueB = this.spacesLeft(b);
        } else {
          valueA = a[this.sortBy];
          valueB = b[this.sortBy];
        }
        if (typeof valueA === "string") {
          return valueA.localeCompare(valueB) * direction; // text: A-Z
        }
        return (valueA - valueB) * direction;              // numbers: low-high
      });
      return list;
    },
  },

  methods: {
    imageUrl(image) {
      return API_URL + "/images/" + image;
    },

    // Spaces left = spaces in the database minus the ones already in my cart
    spacesLeft(lesson) {
      const inCart = this.cart.filter((item) => item._id === lesson._id).length;
      return lesson.space - inCart;
    },

    // ---------- FETCH (GET) ----------
    // GET all lessons from the /lessons route (uses fetch + promise)
    getLessons() {
      this.loading = true;
      fetch(API_URL + "/lessons")
        .then((response) => response.json())
        .then((data) => {
          this.lessons = data;
          this.loading = false;
          this.errorMessage = "";
        })
        .catch(() => {
          this.loading = false;
          this.errorMessage = "Could not load lessons. The server may be waking up, please refresh in 30 seconds.";
        });
    },

    getTeachers() {
      fetch(API_URL + "/teachers")
        .then((response) => response.json())
        .then((data) => {
          this.teachers = data;
        });
    },

    // CHALLENGE: search is done by the back-end, we just send the text
    searchLessons() {
      this.selectedTeacher = ""; // searching clears the teacher filter
      const url = API_URL + "/search?q=" + encodeURIComponent(this.searchText);
      fetch(url)
        .then((response) => response.json())
        .then((data) => {
          this.lessons = data;
        });
    },

    // CHALLENGE: show only the lessons of the chosen teacher
    filterByTeacher() {
      this.searchText = ""; // choosing a teacher clears the search
      if (this.selectedTeacher === "") {
        this.getLessons();
        return;
      }
      fetch(API_URL + "/teachers/" + this.selectedTeacher + "/lessons")
        .then((response) => response.json())
        .then((data) => {
          this.lessons = data;
        });
    },

    // ---------- CART ----------
    addToCart(lesson) {
      if (this.spacesLeft(lesson) > 0) {
        this.cart.push({ ...lesson }); // add one space (a copy of the lesson)
        this.orderMessage = "";
      }
    },

    removeFromCart(index) {
      // removing it from the cart automatically gives the space back,
      // because spacesLeft() counts what is in the cart
      this.cart.splice(index, 1);
    },

    togglePage() {
      this.showCart = !this.showCart;
    },

    // ---------- CHECKOUT (POST + PUT) ----------
    checkout() {
      // group the cart by lesson: { lessonId: number of spaces }
      const counts = {};
      this.cart.forEach((item) => {
        counts[item._id] = (counts[item._id] || 0) + 1;
      });

      const orderLessons = Object.keys(counts).map((id) => ({
        lessonId: id,
        spaces: counts[id],
      }));

      const order = {
        name: this.name.trim(),
        phone: this.phone.trim(),
        lessons: orderLessons,
      };

      // 1. POST the new order
      fetch(API_URL + "/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      })
        .then((response) => response.json())
        .then(() => {
          // 2. PUT the new number of spaces for every lesson in the order
          const updates = orderLessons.map((ol) => {
            const lesson = this.cart.find((item) => item._id === ol.lessonId);
            const newSpace = lesson.space - ol.spaces;
            return fetch(API_URL + "/lessons/" + ol.lessonId, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ space: newSpace }),
            });
          });
          return Promise.all(updates); // wait for all the PUT requests
        })
        .then(() => {
          this.orderMessage = "Thank you " + this.name + ", your order has been submitted!";
          this.cart = [];
          this.name = "";
          this.phone = "";
          this.getLessons(); // reload lessons so the new spaces show
        })
        .catch(() => {
          this.orderMessage = "Something went wrong, please try again.";
        });
    },
  },
});

app.mount("#app");
