const $ = (sel) => document.querySelector(sel);

const state = {
  selectedId: null,
  page: 1,
  size: 10,
};

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 1800);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function api(url, options) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    let payload = null;
    try { payload = await res.json(); } catch (e) {}
    const msg = payload?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  if (res.status === 204) return null;
  return await res.json();
}

async function loadCount() {
  const cnt = await api("/api/posts/count");
  $("#totalCount").textContent = `총 ${cnt}건`;
}

function renderList(posts) {
  const list = $("#list");
  if (!posts || posts.length === 0) {
    list.innerHTML = `<div class="item" style="cursor:default; opacity:0.9;">
      <div class="item__title">게시글이 없습니다.</div>
      <div class="item__meta"><span>오른쪽에서 새 글을 작성해보세요.</span></div>
    </div>`;
    return;
  }

  list.innerHTML = posts.map(p => {
    const selected = state.selectedId === p.id ? 'style="border-color: rgba(106,166,255,0.55); background: rgba(106,166,255,0.12);"' : "";
    return `<div class="item" data-id="${p.id}" ${selected}>
      <div class="item__top">
        <div class="item__title">${escapeHtml(p.title)}</div>
        <span class="badge">#${p.id}</span>
      </div>
      <div class="item__meta">
        <span>작성자: ${escapeHtml(p.author)}</span>
        <span>조회수: ${p.viewCount}</span>
        <span>수정: ${p.updatedAt?.replace("T", " ") ?? "-"}</span>
      </div>
    </div>`;
  }).join("");

  list.querySelectorAll(".item[data-id]").forEach(el => {
    el.addEventListener("click", async () => {
      const id = Number(el.dataset.id);
      await selectPost(id, true);
    });
  });
}

function fillDetail(p) {
  $("#detailMeta").textContent = p ? `GET /api/posts/${p.id}` : "선택된 게시글이 없습니다.";
  $("#dTitle").textContent = p?.title ?? "-";
  $("#dAuthor").textContent = p?.author ?? "-";
  $("#dView").textContent = p?.viewCount ?? "-";
  $("#dCreated").textContent = p?.createdAt ? p.createdAt.replace("T", " ") : "-";
  $("#dUpdated").textContent = p?.updatedAt ? p.updatedAt.replace("T", " ") : "-";
  $("#dContent").textContent = p?.content ?? "-";

  const enabled = !!p;
  $("#btnViewNoInc").disabled = !enabled;
  $("#btnEdit").disabled = !enabled;
  $("#btnDelete").disabled = !enabled;
}

function setEditorMode(mode, post) {
  if (mode === "create") {
    $("#editorTitle").textContent = "새 글 작성";
    $("#editorMeta").textContent = "POST /api/posts";
    $("#postId").value = "";
    $("#title").value = "";
    $("#content").value = "";
    $("#author").value = "";
    $("#author").disabled = false;
    $("#btnSubmit").textContent = "등록";
    return;
  }

  $("#editorTitle").textContent = `수정 (id=${post.id})`;
  $("#editorMeta").textContent = `PUT /api/posts/${post.id}`;
  $("#postId").value = post.id;
  $("#title").value = post.title ?? "";
  $("#content").value = post.content ?? "";
  $("#author").value = post.author ?? "";
  $("#author").disabled = true;
  $("#btnSubmit").textContent = "수정";
}

async function loadList() {
  state.page = Number($("#page").value || "1");
  state.size = Number($("#size").value || "10");
  $("#pagerText").textContent = String(state.page);

  const posts = await api(`/api/posts?page=${state.page}&size=${state.size}`);
  renderList(posts);
}

async function selectPost(id, increaseView) {
  state.selectedId = id;
  await loadList();
  const p = await api(`/api/posts/${id}?increaseView=${increaseView ? "true" : "false"}`);
  fillDetail(p);
  setEditorMode("edit", p);
  toast(increaseView ? "상세 조회(조회수 +1)" : "상세 조회(조회수 유지)");
  await loadCount();
}

async function createPost(payload) {
  await api("/api/posts", { method: "POST", body: JSON.stringify(payload) });
  toast("등록 완료");
  setEditorMode("create");
  await loadCount();
  await loadList();
}

async function updatePost(id, payload) {
  await api(`/api/posts/${id}`, { method: "PUT", body: JSON.stringify(payload) });
  toast("수정 완료");
  await loadCount();
  await loadList();
  await selectPost(id, false);
}

async function deletePost(id) {
  await api(`/api/posts/${id}`, { method: "DELETE" });
  toast("삭제 완료(소프트 삭제)");
  state.selectedId = null;
  fillDetail(null);
  setEditorMode("create");
  await loadCount();
  await loadList();
}

function bindEvents() {
  $("#btnReload").addEventListener("click", async () => {
    state.selectedId = null;
    fillDetail(null);
    setEditorMode("create");
    $("#page").value = "1";
    await init();
  });

  $("#btnLoad").addEventListener("click", async () => {
    await loadList();
    await loadCount();
    toast("목록 조회 완료");
  });

  $("#btnPrev").addEventListener("click", async () => {
    const p = Math.max(Number($("#page").value || "1") - 1, 1);
    $("#page").value = String(p);
    await loadList();
  });

  $("#btnNext").addEventListener("click", async () => {
    const p = Number($("#page").value || "1") + 1;
    $("#page").value = String(p);
    await loadList();
  });

  $("#btnViewNoInc").addEventListener("click", async () => {
    if (!state.selectedId) return;
    await selectPost(state.selectedId, false);
  });

  $("#btnEdit").addEventListener("click", async () => {
    if (!state.selectedId) return;
    const p = await api(`/api/posts/${state.selectedId}?increaseView=false`);
    setEditorMode("edit", p);
    toast("수정 모드");
  });

  $("#btnDelete").addEventListener("click", async () => {
    if (!state.selectedId) return;
    const ok = confirm(`게시글(id=${state.selectedId})을 삭제할까요? (소프트 삭제)`);
    if (!ok) return;
    await deletePost(state.selectedId);
  });

  $("#btnReset").addEventListener("click", () => {
    state.selectedId = null;
    fillDetail(null);
    setEditorMode("create");
    toast("작성 폼 초기화");
  });

  $("#form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const idStr = $("#postId").value;
    const title = $("#title").value.trim();
    const content = $("#content").value.trim();
    const author = $("#author").value.trim();

    if (!title) return toast("제목을 입력해주세요.");
    if (!content) return toast("내용을 입력해주세요.");

    if (!idStr) {
      if (!author) return toast("작성자를 입력해주세요.");
      await createPost({ title, content, author });
      return;
    }

    const id = Number(idStr);
    await updatePost(id, { title, content });
  });
}

async function init() {
  try {
    await loadCount();
    await loadList();
    setEditorMode("create");
    fillDetail(null);
  } catch (e) {
    console.error(e);
    toast(`오류: ${e.message}`);
  }
}

bindEvents();
init();
