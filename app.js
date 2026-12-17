const API_URL = "https://m00872915-after-school.onrender.com";

const app = Vue.createApp({
  data() {
    return {
      lessons: [],
      teachers: [],
      cart: [],
      showCart: false,
      sortBy: "topic",
      sortOrder: "asc",
      searchText: "",
      selectedTeacher: "",
      name: "",
      phone: "",
      orderMessage: "",
      loading: false,
    };
  },

  created() {
    this.getLessons();
    this.getTeachers();
  },

  computed: {
    nameValid() {
      return /^[A-Za-z ]+$/.test(this.name.trim());
    },
    phoneValid() {
      return /^[0-9]+$/.test(this.phone.trim());
    },
    cartTotal() {
      return this.cart.reduce((total, item) => total + item.price, 0);
    },
    sortedLessons() {
      const list = [...this.lessons];
      const direction = this.sortOrder === "asc" ? 1 : -1;

      list.sort((a, b) => {
        let valueA, valueB;
        if (this.sortBy === "space") {
          valueA = this.spacesLeft(a);
          valueB = this.spacesLeft(b);
        } else {
          valueA = a[this.sortBy];
          valueB = b[this.sortBy];
        }
        if (typeof valueA === "string") {
          return valueA.localeCompare(valueB) * direction;
        }
        return (valueA - valueB) * direction;
      });
      return list;
    },
  },

  methods: {
    imageUrl(image) {
      return API_URL + "/images/" + image;
    },

    spacesLeft(lesson) {
      const inCart = this.cart.filter((item) => item._id === lesson._id).length;
      return lesson.space - inCart;
    },

    getLessons() {
      this.loading = true;
      fetch(API_URL + "/lessons")
        .then((response) => response.json())
        .then((data) => {
          this.lessons = data;
          this.loading = false;
        });
    },

    getTeachers() {
      fetch(API_URL + "/teachers")
        .then((response) => response.json())
        .then((data) => {
          this.teachers = data;
        });
    },

    searchLessons() {
      this.selectedTeacher = "";
      const url = API_URL + "/search?q=" + encodeURIComponent(this.searchText);
      fetch(url)
        .then((response) => response.json())
        .then((data) => {
          this.lessons = data;
        });
    },

    filterByTeacher() {
      this.searchText = "";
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

    addToCart(lesson) {
      if (this.spacesLeft(lesson) > 0) {
        this.cart.push({ ...lesson });
        this.orderMessage = "";
      }
    },

    removeFromCart(index) {
      this.cart.splice(index, 1);
    },

    togglePage() {
      this.showCart = !this.showCart;
    },

    checkout() {
      const orderLessons = [];
      this.cart.forEach((item) => {
        const found = orderLessons.find((l) => l.lessonId === item._id);
        if (found) {
          found.spaces = found.spaces + 1;
        } else {
          orderLessons.push({ lessonId: item._id, spaces: 1, space: item.space });
        }
      });

      const order = {
        name: this.name.trim(),
        phone: this.phone.trim(),
        lessons: orderLessons.map((l) => ({ lessonId: l.lessonId, spaces: l.spaces })),
      };

      fetch(API_URL + "/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      })
        .then((response) => response.json())
        .then(() => {
          const updates = orderLessons.map((l) =>
            fetch(API_URL + "/lessons/" + l.lessonId, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ space: l.space - l.spaces }),
            })
          );
          return Promise.all(updates);
        })
        .then(() => {
          this.orderMessage = "Thank you " + this.name + ", your order has been submitted!";
          this.cart = [];
          this.name = "";
          this.phone = "";
          this.getLessons();
        });
    },
  },
});

app.mount("#app");
