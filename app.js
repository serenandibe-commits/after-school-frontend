// CST3144 After School Lessons - Front-End (Vue.js 3)
// Student: M00872915

// Address of my Express server on render.com
const API_URL = "https://m00872915-after-school.onrender.com";

const app = Vue.createApp({
  data() {
    return {
      lessons: [],        // lessons received from the server
      sortBy: "topic",    // topic, location, price or space
      sortOrder: "asc",   // asc or desc
    };
  },

  // created() runs as soon as the app starts
  created() {
    this.getLessons();
  },

  computed: {
    // Returns a sorted COPY of the lessons, based on sortBy and sortOrder
    sortedLessons() {
      const list = [...this.lessons];
      const direction = this.sortOrder === "asc" ? 1 : -1;

      list.sort((a, b) => {
        const valueA = a[this.sortBy];
        const valueB = b[this.sortBy];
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

    // ---------- FETCH (GET) ----------
    // GET all lessons from the /lessons route (uses fetch + promise)
    getLessons() {
      fetch(API_URL + "/lessons")
        .then((response) => response.json())
        .then((data) => {
          this.lessons = data;
        });
    },
  },
});

app.mount("#app");
