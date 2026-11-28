// CST3144 After School Lessons - Front-End (Vue.js 3)
// Student: M00872915

// Address of my Express server on render.com
const API_URL = "https://m00872915-after-school.onrender.com";

const app = Vue.createApp({
  data() {
    return {
      lessons: [],        // lessons received from the server
      cart: [],           // one entry per space added to the cart
      showCart: false,    // false = lessons page, true = cart page
      sortBy: "topic",    // topic, location, price or space
      sortOrder: "asc",   // asc or desc
      name: "",
      phone: "",
      orderMessage: "",
    };
  },

  // created() runs as soon as the app starts
  created() {
    this.getLessons();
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
      fetch(API_URL + "/lessons")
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

    // ---------- CHECKOUT ----------
    checkout() {
      this.orderMessage = "Thank you " + this.name + ", your order has been submitted!";
      this.cart = [];
      this.name = "";
      this.phone = "";
    },
  },
});

app.mount("#app");
