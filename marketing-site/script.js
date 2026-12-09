(() => {
  const grid = document.querySelector(".grid");
  const tiles = [...document.querySelectorAll(".tile")];

  if (!grid || tiles.length === 0) return;

  const closeTile = (tile) => {
    tile.classList.remove("is-flipped");
    const trigger = tile.querySelector(".tile__trigger");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  };

  const openTile = (tile) => {
    tiles.forEach((other) => {
      if (other !== tile) closeTile(other);
    });
    tile.classList.add("is-flipped");
    const trigger = tile.querySelector(".tile__trigger");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    if (tile.dataset.division === "contact") {
      const field = tile.querySelector("#contact-name");
      window.setTimeout(() => field && field.focus(), 60);
    }
  };

  const syncOpenState = () => {
    grid.classList.toggle(
      "has-open",
      tiles.some((tile) => tile.classList.contains("is-flipped"))
    );
  };

  tiles.forEach((tile) => {
    const trigger = tile.querySelector(".tile__trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      if (tile.classList.contains("is-flipped")) {
        closeTile(tile);
      } else {
        openTile(tile);
      }
      syncOpenState();
    });

    tile.querySelectorAll("[data-close]").forEach((button) => {
      button.addEventListener("click", () => {
        closeTile(tile);
        syncOpenState();
        trigger.focus();
      });
    });
  });

  const form = document.querySelector("#contact-form");
  if (form) {
    const status = form.querySelector(".contact-form__status");
    const submit = form.querySelector(".contact-form__submit");

    const setStatus = (text, isError) => {
      status.textContent = text;
      status.classList.toggle("is-error", Boolean(isError));
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      if (String(data.get("_honey") || "").trim() !== "") {
        setStatus("Message envoyé.", false);
        form.reset();
        return;
      }

      submit.disabled = true;
      setStatus("Envoi en cours…", false);

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: data.get("name"),
            email: data.get("email"),
            message: data.get("message"),
            website: data.get("_honey") || "",
          }),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || payload.ok !== true) {
          setStatus("L’envoi n’a pas abouti. Réessayez.", true);
          return;
        }
        setStatus(
          "Message envoyé. Nous vous répondons dès que possible.",
          false
        );
        form.reset();
      } catch {
        setStatus("L’envoi n’a pas abouti. Réessayez.", true);
      } finally {
        submit.disabled = false;
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    let closed = false;
    tiles.forEach((tile) => {
      if (tile.classList.contains("is-flipped")) {
        closeTile(tile);
        closed = true;
      }
    });

    if (closed) syncOpenState();
  });
})();
