import { onMounted, onUnmounted, ref } from "vue";

const key = "xxrs-reading-size-v1";
const className = "large-reading";

export function useReadingSize() {
  const largeReading = ref(false);
  const readingNotice = ref("");

  function apply(large: boolean) {
    largeReading.value = large;
    document.documentElement.classList.toggle(className, large);
  }

  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) {
      apply(event.newValue === "large");
      readingNotice.value = "";
    }
  }

  function setTextSize(large: boolean) {
    apply(large);
    try {
      localStorage.setItem(key, large ? "large" : "standard");
      readingNotice.value = "";
    } catch {
      readingNotice.value = "字号已调整，本次未能记住设置。";
    }
  }

  onMounted(() => {
    try {
      apply(localStorage.getItem(key) === "large");
    } catch {
      apply(false);
    }
    window.addEventListener("storage", sync);
  });
  onUnmounted(() => {
    window.removeEventListener("storage", sync);
    document.documentElement.classList.remove(className);
  });

  return { largeReading, readingNotice, setTextSize };
}
