    const LENGTH = 6;
    const CORRECT = "123456";
    const wrap = document.getElementById("otp");
    const msg = document.getElementById("msg");
    const verifyBtn = document.getElementById("verify");
    const resend = document.getElementById("resend");
    const secsEl = document.getElementById("secs");

    wrap.innerHTML = Array.from({ length: LENGTH }, (_, i) =>
      `<input class="box" maxlength="1" inputmode="numeric" autocomplete="one-time-code" aria-label="Digit ${i+1}" />`).join("");
    const boxes = [...wrap.querySelectorAll(".box")];

    function code() { return boxes.map(b => b.value).join(""); }
    function clearState() { boxes.forEach(b => b.classList.remove("bad", "ok")); msg.className = "msg"; msg.innerHTML = "&nbsp;"; }

    boxes.forEach((box, i) => {
      box.addEventListener("input", () => {
        box.value = box.value.replace(/\D/g, "").slice(-1);
        box.classList.toggle("filled", !!box.value);
        clearState();
        if (box.value && i < LENGTH - 1) boxes[i + 1].focus();
        if (code().length === LENGTH) verify();
      });
      box.addEventListener("keydown", e => {
        if (e.key === "Backspace" && !box.value && i > 0) {
          boxes[i - 1].value = ""; boxes[i - 1].classList.remove("filled"); boxes[i - 1].focus();
        } else if (e.key === "ArrowLeft" && i > 0) boxes[i - 1].focus();
        else if (e.key === "ArrowRight" && i < LENGTH - 1) boxes[i + 1].focus();
        else if (e.key === "Enter") verify();
      });
      box.addEventListener("paste", e => {
        e.preventDefault();
        const digits = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, LENGTH);
        digits.split("").forEach((d, k) => { boxes[k].value = d; boxes[k].classList.add("filled"); });
        boxes[Math.min(digits.length, LENGTH - 1)].focus();
        if (digits.length === LENGTH) verify();
      });
    });

    function verify() {
      const c = code();
      if (c.length < LENGTH) {
        msg.className = "msg bad"; msg.textContent = "Please enter all 6 digits.";
        return;
      }
      if (c === CORRECT) {
        boxes.forEach(b => b.classList.add("ok"));
        msg.className = "msg ok"; msg.textContent = "Verified! Redirecting... ✓";
      } else {
        wrap.classList.remove("bad"); void wrap.offsetWidth; wrap.classList.add("bad");
        boxes.forEach(b => b.classList.add("bad"));
        msg.className = "msg bad"; msg.textContent = "Incorrect code. Try again.";
        setTimeout(() => { boxes.forEach(b => { b.value = ""; b.classList.remove("filled"); }); clearState(); boxes[0].focus(); }, 900);
      }
    }

    verifyBtn.addEventListener("click", verify);

    let left = 30;
    const t = setInterval(() => {
      left--; secsEl.textContent = left;
      if (left <= 0) { clearInterval(t); resend.disabled = false; resend.innerHTML = "Resend code"; }
    }, 1000);
    resend.addEventListener("click", () => {
      left = 30; resend.disabled = true; resend.innerHTML = `Resend in <span id="secs">30</span>s`;
      const s = resend.querySelector("span");
      const t2 = setInterval(() => {
        left--; s.textContent = left;
        if (left <= 0) { clearInterval(t2); resend.disabled = false; resend.textContent = "Resend code"; }
      }, 1000);
    });

    boxes[0].focus();
  
