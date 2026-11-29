// WebMCP: in-page tools for browser agents (draft W3C API, document.modelContext).
// Everything here answers from the facts the page already shows, plus two small
// actions: opening a link and switching the page language.
// No tool is registered in browsers that do not implement modelContext.
(function () {
  "use strict";

  var doc = document;
  var hasContext = (doc.modelContext && typeof doc.modelContext.registerTool === "function") ||
    (window.navigator && window.navigator.modelContext && typeof window.navigator.modelContext.registerTool === "function");
  if (!hasContext) return;

  var S = window.SITE || {};
  var A = S.agent || {};
  var LINKS = Array.isArray(A.links) ? A.links : [];
  var CONTACT = Array.isArray(A.contact) ? A.contact : [];

  function pageLang() {
    var l = doc.documentElement.getAttribute("data-lang");
    if (!l) {
      try {
        l = localStorage.getItem("lang");
      } catch (e) {
        l = "";
      }
    }
    return (S.langs || []).indexOf(l) !== -1 ? l : S.defaultLang || "fa";
  }

  // Localised text: { fa, en } in, one string out.
  function pick(v, l) {
    if (!v) return "";
    if (typeof v === "string") return v;
    return v[l] || v[S.defaultLang || "fa"] || "";
  }

  function reply(md) {
    return { content: [{ type: "text", text: md }] };
  }

  // document.modelContext is the entry point the current draft defines;
  // navigator.modelContext is only the deprecated alias.
  function register(tool) {
    if (document.modelContext && typeof document.modelContext.registerTool === "function") {
      document.modelContext.registerTool(tool);
      return;
    }
    if (window.navigator && window.navigator.modelContext && typeof window.navigator.modelContext.registerTool === "function") {
      window.navigator.modelContext.registerTool(tool);
    }
  }

  var LANG_ARG = {
    type: "string",
    enum: ["fa", "en"],
    description: "Which language to answer in. Defaults to the language the page is showing."
  };

  register({
    name: "get_profile",
    description: "Read the profile of the person this page belongs to: name, role, about text, topics they work with, and languages available.",
    inputSchema: { type: "object", properties: { language: LANG_ARG }, required: [], additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: function (args) {
      var l = (args && args.language) || pageLang();
      var out = ["# " + (S.name || "AsliCode")];
      var role = pick(A.role, l);
      if (role) out.push("Role: " + role);
      var about = pick(A.about, l);
      if (about) out.push("", about);
      if (A.names && A.names.length) out.push("", "Also written as: " + A.names.join(", "));
      if (A.knows && A.knows.length) out.push("Works with: " + A.knows.join(", "));
      if (S.langs && S.langs.length) out.push("Page languages: " + S.langs.join(", "));
      return reply(out.join("\n"));
    }
  });

  register({
    name: "list_links",
    description: "List the links published on this page as markdown, optionally filtered by a word from the link label or id, for example telegram, github or website.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Optional word to filter links by, matched against the link id and its label." },
        language: LANG_ARG
      },
      required: [],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true },
    execute: function (args) {
      var l = (args && args.language) || pageLang();
      var q = String((args && args.query) || "").toLowerCase();
      var out = [];
      for (var i = 0; i < LINKS.length; i++) {
        var link = LINKS[i];
        var label = pick(link.label, l) || link.id;
        if (q && (link.id + " " + label).toLowerCase().indexOf(q) === -1) continue;
        out.push("- [" + label + "](" + link.url + ")");
      }
      if (!out.length) return reply("No link on this page matches \"" + q + "\". The page publishes " + LINKS.length + " link(s); call list_links without a query to see them all.");
      return reply("# Links\n\n" + out.join("\n"));
    }
  });

  register({
    name: "get_contact",
    description: "Get the contact channels this site publishes: Telegram, Instagram, GitHub and the contact page, with what each one is for. No email address or phone number is published.",
    inputSchema: { type: "object", properties: { language: LANG_ARG }, required: [], additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: function (args) {
      var l = (args && args.language) || pageLang();
      var out = ["# Contact", ""];
      for (var i = 0; i < CONTACT.length; i++) {
        var c = CONTACT[i];
        var url = /^https?:\/\//i.test(c.url) ? c.url : location.origin + c.url;
        out.push("- [" + c.label + "](" + url + ") — " + pick(c.note, l));
      }
      out.push("", "Telegram is the reliable channel for a reply. No email address or phone number is published on this site.");
      return reply(out.join("\n"));
    }
  });

  register({
    name: "visit_link",
    description: "Visit one of the links published on this page, chosen by the id list_links returns. This navigates the page to that link.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "The link id from list_links, for example telegram, instagram or website." }
      },
      required: ["id"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: false },
    execute: function (args) {
      var id = String((args && args.id) || "").toLowerCase();
      for (var i = 0; i < LINKS.length; i++) {
        if (LINKS[i].id !== id) continue;
        var url = LINKS[i].url;
        location.href = url;
        return reply("Opened " + id + ": " + url);
      }
      return reply("There is no link with id \"" + id + "\" on this page. Call list_links to see the ids that exist.");
    }
  });

  register({
    name: "set_language",
    description: "Switch the page between Persian (fa) and English (en). This reloads the page in the chosen language.",
    inputSchema: {
      type: "object",
      properties: {
        language: { type: "string", enum: ["fa", "en"], description: "The language to switch the page to: fa for Persian, en for English." }
      },
      required: ["language"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: false },
    execute: function (args) {
      var l = args && args.language;
      if (l !== "fa" && l !== "en") return reply("Unsupported language \"" + l + "\". Use fa or en.");
      try {
        localStorage.setItem("lang", l);
      } catch (e) {
        /* private mode: the URL still carries the language */
      }
      var next = l === (S.defaultLang || "fa") ? location.pathname : location.pathname + "?lang=" + l;
      location.href = next;
      return reply("Switched the page to " + (l === "fa" ? "Persian (fa)" : "English (en)") + ".");
    }
  });
})();
