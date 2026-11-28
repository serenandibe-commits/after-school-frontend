// CST3144 After School Lessons - Front-End (Vue.js 3)
// Student: M00872915

// Address of my Express server on render.com
const API_URL = "https://m00872915-after-school.onrender.com";

const app = Vue.createApp({
  data() {
    return {
      lessons: [],        // lessons received from the server
    };
  },

  // created() runs as soon as the app starts
  created() {
    this.getLessons();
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
