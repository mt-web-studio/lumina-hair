/**
 * LUMINA HAIR - 共通スクリプト
 * 4ページ（index / menu / staff / contact）共通で読み込む
 * - ハンバーガーメニューの開閉
 * - 現在ページの aria-current 付与
 * - 予約フォームのバリデーションと擬似送信
 */
(function () {
  "use strict";

  initNavToggle();
  markCurrentNavLink();
  initContactForm();

  /**
   * モバイル用ハンバーガーメニューの開閉制御
   */
  function initNavToggle() {
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("siteNav");

    if (!toggle || !nav) {
      return;
    }

    toggle.addEventListener("click", function () {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen);
    });

    document.addEventListener("keydown", function (event) {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      if (event.key === "Escape" && isOpen) {
        setNavOpen(false);
        toggle.focus();
      }
    });

    function setNavOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    }
  }

  /**
   * 現在表示中のページに対応するナビリンクへ aria-current="page" を付与
   */
  function markCurrentNavLink() {
    const links = document.querySelectorAll(".site-nav__link, .site-footer__nav a");
    const currentPath = window.location.pathname.split("/").pop() || "index.html";

    links.forEach(function (link) {
      const linkPath = link.getAttribute("href");
      if (linkPath === currentPath) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /**
   * 予約フォームのクライアント側バリデーションと擬似送信
   */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) {
      return;
    }

    const statusBox = document.getElementById("formStatus");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const fields = [
      {
        input: form.elements.namedItem("name"),
        errorId: "nameError",
        validate: function (value) {
          return value.trim() !== "" ? "" : "お名前を入力してください。";
        },
      },
      {
        input: form.elements.namedItem("email"),
        errorId: "emailError",
        validate: function (value) {
          if (value.trim() === "") {
            return "メールアドレスを入力してください。";
          }
          return emailPattern.test(value.trim())
            ? ""
            : "メールアドレスの形式が正しくありません。";
        },
      },
      {
        input: form.elements.namedItem("phone"),
        errorId: "phoneError",
        validate: function (value) {
          return value.trim() !== "" ? "" : "電話番号を入力してください。";
        },
      },
      {
        input: form.elements.namedItem("menu"),
        errorId: "menuError",
        validate: function (value) {
          return value !== "" ? "" : "ご希望のメニューをお選びください。";
        },
      },
      {
        input: form.elements.namedItem("date"),
        errorId: "dateError",
        validate: function (value) {
          return value.trim() !== "" ? "" : "ご希望日を入力してください。";
        },
      },
      {
        input: form.elements.namedItem("time"),
        errorId: "timeError",
        validate: function (value) {
          return value.trim() !== "" ? "" : "ご希望時間を入力してください。";
        },
      },
    ];

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      let firstInvalid = null;
      let hasError = false;

      fields.forEach(function (field) {
        if (!field.input) {
          return;
        }
        const message = field.validate(field.input.value);
        const errorEl = document.getElementById(field.errorId);

        if (message) {
          hasError = true;
          field.input.setAttribute("aria-invalid", "true");
          if (errorEl) {
            errorEl.textContent = message;
          }
          if (!firstInvalid) {
            firstInvalid = field.input;
          }
        } else {
          field.input.removeAttribute("aria-invalid");
          if (errorEl) {
            errorEl.textContent = "";
          }
        }
      });

      if (hasError) {
        showStatus("入力内容をご確認ください。", "error");
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      // ポートフォリオ用の擬似送信のため、実際の通信は行わない
      showStatus(
        "ご予約・お問い合わせを受け付けました（本サイトはポートフォリオのため、実際には送信されません）。",
        "success"
      );
      form.reset();
      fields.forEach(function (field) {
        if (field.input) {
          field.input.removeAttribute("aria-invalid");
        }
        const errorEl = document.getElementById(field.errorId);
        if (errorEl) {
          errorEl.textContent = "";
        }
      });
    });

    function showStatus(message, type) {
      if (!statusBox) {
        return;
      }
      statusBox.textContent = message;
      statusBox.classList.remove("form-status--success", "form-status--error");
      statusBox.classList.add(
        type === "success" ? "form-status--success" : "form-status--error"
      );
    }
  }
})();
