import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownRight,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Code2,
  Download,
  ExternalLink,
  Globe2,
  GraduationCap,
  Link2,
  Menu,
  Moon,
  Palette,
  Plus,
  Send,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import "./index.css";
import ProfileImage from "../assets/img/profile-pic.png";

const navItems = [
  "Skills",
  "Journey",
  "Achievements",
  "Services",
  "Projects",
  "Contact",
];
const skillIcons = {
  Java: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg",
  "Spring Boot": "https://cdn.simpleicons.org/spring",
  Hibernate: "https://cdn.simpleicons.org/hibernate",
  Microservices: "https://cdn.simpleicons.org/kubernetes",
  AWS: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
  Jenkins: "https://cdn.simpleicons.org/jenkins",
};
const defaultSkills = [
  ["HTML 5", "Advanced", "/assets/img/html-1.svg"],
  ["CSS 3", "Advanced", "/assets/img/css-3.svg"],
  ["React", "Advanced", "/assets/img/react-2.svg"],
  ["JavaScript", "Advanced", "/assets/img/logo-javascript.svg"],
  ["Node.js", "Advanced", "/assets/img/nodejs-1.svg"],
  ["MongoDB", "Advanced", "/assets/img/mongodb-svgrepo-com.svg"],
  ["Git", "Advanced", "/assets/img/git-icon.svg"],
  ["Azure", "Advanced", "/assets/img/azure.png"],
  ["Java", "Advanced", skillIcons.Java],
  ["Spring Boot", "Advanced", skillIcons["Spring Boot"]],
  ["Hibernate", "Advanced", skillIcons.Hibernate],
  ["Microservices", "Advanced", skillIcons.Microservices],
  ["AWS", "Advanced", skillIcons.AWS],
  ["Jenkins", "Advanced", skillIcons.Jenkins],
];
const defaultProjects = [
  {
    title: "Shadi Expert",
    type: "Product design",
    image: "/assets/img/Shadi-expert.png",
    url: "https://shadiexpert.com/",
    number: "01",
  },
  {
    title: "Njoy Holidays",
    type: "Web application",
    image: "/assets/img/NjoyHolidayz.jpeg",
    url: "https://njoy-holidays-frontend.vercel.app/",
    number: "02",
  },
  {
    title: "SyncUp",
    type: "Web application",
    image: "/assets/img/syncup-cover.svg",
    url: "https://syncup-frontend-zeta.vercel.app/",
    number: "03",
  },
  {
    title: "Murec",
    type: "Web application",
    image: "/assets/img/murec.jpeg",
    url: "https://murec-frontend.vercel.app/",
    number: "04",
  },
];
const defaultAchievements = [
  {
    title: "3+ years of experience",
    detail: "Designing and developing thoughtful digital products.",
    year: "2021 — Present",
  },
  {
    title: "8+ completed projects",
    detail: "Websites, web applications, and product experiences delivered.",
    year: "Selected work",
  },
  {
    title: "Full stack toolkit",
    detail: "Frontend, backend, cloud, and delivery skills in one workflow.",
    year: "Java + MERN + AWS",
  },
];
const defaultPortfolio = {
  skills: defaultSkills,
  projects: defaultProjects,
  achievements: defaultAchievements,
};

function loadPortfolioData() {
  try {
    const saved = localStorage.getItem("baijnath-portfolio-data");
    if (!saved) return defaultPortfolio;
    const data = { ...defaultPortfolio, ...JSON.parse(saved) };
    const removedTitles = new Set(["The Indian Dust", "Digital Shadi"]);
    const existingProjects = Array.isArray(data.projects)
      ? data.projects.filter((project) => !removedTitles.has(project.title))
      : [];
    const existingUrls = new Set(
      existingProjects.map((project) => project.url),
    );
    const defaultsByUrl = new Map(
      defaultProjects.map((project) => [project.url, project]),
    );
    data.projects = [
      ...existingProjects,
      ...defaultProjects.filter((project) => !existingUrls.has(project.url)),
    ].map((project, index) => {
      const defaultProject = defaultsByUrl.get(project.url);
      return {
        ...project,
        ...(defaultProject ? { image: defaultProject.image } : {}),
        number: String(index + 1).padStart(2, "0"),
      };
    });
    return data;
  } catch {
    return defaultPortfolio;
  }
}
const testimonials = [
  {
    quote:
      "Working with Baijnath on Shadi Expert made a remarkable impression. He executed the project with excellent quality and attention, all at a reasonable cost.",
    name: "Aditya Mishra",
    role: "Client, Shadi Expert",
  },
  {
    quote:
      "He consistently delivers outstanding quality and attention to detail while maintaining cost-efficiency. His service is exceptional.",
    name: "Aditya Mishra",
    role: "Client, Digital Shadi",
  },
];

function SectionHeading({ eyebrow, title, dark = false }) {
  return (
    <div className={`mb-12 ${dark ? "text-paper" : ""}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="section-title">{title}</h2>
    </div>
  );
}

async function responseJson(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

function fetchWithTimeout(url, options = {}, timeout = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  return fetch(url, { ...options, signal: controller.signal }).finally(() =>
    clearTimeout(timer),
  );
}

function AdminLogin({ onLogin, setupRequired }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mode, setMode] = useState(setupRequired ? "register" : "login");
  const forgot = mode === "forgot";
  const register = mode === "register";
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (register && form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const endpoint = forgot
      ? "/api/auth/forgot-password"
      : register
        ? "/api/auth/register"
        : "/api/auth/login";
    const body = forgot ? { email: form.email } : form;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await responseJson(response);
      if (!response.ok)
        return setError(result.error || "Something went wrong.");
      if (forgot) {
        setNotice(
          result.developmentResetUrl
            ? `Development reset link: ${result.developmentResetUrl}`
            : result.message,
        );
        return;
      }
      onLogin(result.admin);
    } catch {
      setError(
        "The server is not running. Start the app with npm.cmd run dev:full.",
      );
    }
  }
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <a className="brand" href="/">
          BK<span>.</span>
        </a>
        <p className="eyebrow">Secure admin access</p>
        <h1>
          {forgot
            ? "Recover your password."
            : register
              ? "Create your admin account."
              : "Welcome back."}
        </h1>
        <p className="auth-copy">
          {forgot
            ? "Enter your admin email and we will send a one-time recovery link."
            : register
              ? "This one-time setup creates the first protected admin account."
              : "Sign in to manage your portfolio content."}
        </p>
        <form className="auth-form" onSubmit={submit}>
          <input
            type="email"
            required
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            placeholder="Admin email"
          />
          {!forgot && (
            <input
              type="password"
              required
              minLength="8"
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
              placeholder={
                register ? "Create password (8+ characters)" : "Password"
              }
            />
          )}
          {register && (
            <input
              type="password"
              required
              minLength="8"
              value={form.confirmPassword}
              onChange={(event) =>
                setForm({ ...form, confirmPassword: event.target.value })
              }
              placeholder="Confirm password"
            />
          )}
          <button className="button button-primary" type="submit">
            {forgot
              ? "Send recovery link"
              : register
                ? "Create admin account"
                : "Sign in"}{" "}
            <ArrowRight />
          </button>
        </form>
        {error && <p className="auth-error">{error}</p>}
        {notice && <p className="auth-notice">{notice}</p>}
        {!register && !forgot && (
          <button
            className="auth-switch"
            onClick={() => {
              setMode("register");
              setError("");
              setNotice("");
            }}
          >
            Sign up
          </button>
        )}
        {!setupRequired && !register && (
          <button
            className="auth-switch"
            onClick={() => {
              setMode("forgot");
              setError("");
              setNotice("");
            }}
          >
            Forgot password?
          </button>
        )}
        {(register || forgot) && (
          <button
            className="auth-switch"
            onClick={() => {
              setMode("login");
              setError("");
              setNotice("");
            }}
          >
            Back to sign in
          </button>
        )}
      </div>
    </div>
  );
}

function ResetPassword({ token }) {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const result = await response.json();
    if (!response.ok) return setError(result.error || "Reset failed.");
    setMessage(result.message);
  }
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <a className="brand" href="/">
          BK<span>.</span>
        </a>
        <p className="eyebrow">Password recovery</p>
        <h1>Choose a new password.</h1>
        <p className="auth-copy">
          Use at least 8 characters. This reset link can only be used once.
        </p>
        <form className="auth-form" onSubmit={submit}>
          <input
            type="password"
            required
            minLength="8"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="New password"
          />
          <button className="button button-primary" type="submit">
            Update password <ArrowRight />
          </button>
        </form>
        {error && <p className="auth-error">{error}</p>}
        {message && (
          <p className="auth-notice">
            {message} <a href="/admin">Sign in</a>
          </p>
        )}
      </div>
    </div>
  );
}

function AdminPanel({ data, setData }) {
  const [auth, setAuth] = useState({
    loading: true,
    admin: null,
    setupRequired: false,
  });
  const resetToken = new URLSearchParams(window.location.search).get("token");
  const [skillForm, setSkillForm] = useState({ name: "", level: "Advanced" });
  const [projectForm, setProjectForm] = useState({
    title: "",
    type: "Web experience",
    image: "",
    url: "",
  });
  const [achievementForm, setAchievementForm] = useState({
    title: "",
    detail: "",
    year: "",
  });

  useEffect(() => {
    if (resetToken) return;
    Promise.all([
      fetchWithTimeout("/api/auth/me"),
      fetchWithTimeout("/api/auth/status"),
    ])
      .then(async ([meResponse, statusResponse]) => {
        const status = statusResponse.ok
          ? await statusResponse.json()
          : { setupRequired: false };
        if (!meResponse.ok)
          return setAuth({
            loading: false,
            admin: null,
            setupRequired: status.setupRequired,
          });
        const result = await meResponse.json();
        const portfolioResponse = await fetch("/api/admin/portfolio");
        if (!portfolioResponse.ok) throw new Error("Portfolio unavailable");
        setData(await portfolioResponse.json());
        setAuth({ loading: false, admin: result.admin, setupRequired: false });
      })
      .catch(() =>
        setAuth({ loading: false, admin: null, setupRequired: true }),
      );
  }, [resetToken, setData]);

  const updateData = async (key, value) => {
    const next = { ...data, [key]: value };
    setData(next);
    await fetch("/api/admin/portfolio", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
  };
  const handleLogin = async (admin) => {
    const response = await fetch("/api/admin/portfolio");
    if (response.ok) setData(await response.json());
    setAuth({ loading: false, admin, setupRequired: false });
  };
  const addSkill = (event) => {
    event.preventDefault();
    if (!skillForm.name.trim()) return;
    updateData("skills", [
      ...data.skills,
      [skillForm.name.trim(), skillForm.level, null],
    ]);
    setSkillForm({ name: "", level: "Advanced" });
  };
  const addProject = (event) => {
    event.preventDefault();
    if (!projectForm.title.trim() || !projectForm.url.trim()) return;
    updateData("projects", [
      ...data.projects,
      {
        ...projectForm,
        number: String(data.projects.length + 1).padStart(2, "0"),
        image: projectForm.image || "/assets/img/project1.jpg",
      },
    ]);
    setProjectForm({ title: "", type: "Web experience", image: "", url: "" });
  };
  const addAchievement = (event) => {
    event.preventDefault();
    if (!achievementForm.title.trim()) return;
    updateData("achievements", [...data.achievements, { ...achievementForm }]);
    setAchievementForm({ title: "", detail: "", year: "" });
  };

  if (resetToken) return <ResetPassword token={resetToken} />;
  if (auth.loading)
    return (
      <div className="auth-shell">
        <p className="auth-loading">Checking secure session...</p>
      </div>
    );
  if (!auth.admin)
    return (
      <AdminLogin onLogin={handleLogin} setupRequired={auth.setupRequired} />
    );

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <a className="brand" href="/">
          BK<span>.</span>
        </a>
        <div>
          <span className="admin-status">Changes save to PostgreSQL</span>
          <button
            className="admin-logout"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              setAuth({ loading: false, admin: null });
            }}
          >
            Log out
          </button>
          <a className="button button-primary" href="/">
            View portfolio <ArrowRight />
          </a>
        </div>
      </header>
      <main className="admin-main">
        <div className="admin-intro">
          <p className="eyebrow">Portfolio control room</p>
          <h1>
            Keep your work
            <br />
            <em>up to date.</em>
          </h1>
          <p>
            Edit the content below and it will appear on the public portfolio
            immediately for every visitor.
          </p>
        </div>
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">01 / Toolkit</p>
              <h2>Skills</h2>
            </div>
            <span>{data.skills.length} items</span>
          </div>
          <form className="admin-form" onSubmit={addSkill}>
            <input
              value={skillForm.name}
              onChange={(event) =>
                setSkillForm({ ...skillForm, name: event.target.value })
              }
              placeholder="Skill name"
            />
            <select
              value={skillForm.level}
              onChange={(event) =>
                setSkillForm({ ...skillForm, level: event.target.value })
              }
            >
              <option>Advanced</option>
              <option>Intermediate</option>
              <option>Learning</option>
            </select>
            <button className="admin-add" type="submit">
              <Plus /> Add skill
            </button>
          </form>
          <div className="admin-list">
            {data.skills.map(([name, level], index) => (
              <div className="admin-row" key={`${name}-${index}`}>
                <strong>{name}</strong>
                <span>{level}</span>
                <button
                  onClick={() =>
                    updateData(
                      "skills",
                      data.skills.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  aria-label={`Remove ${name}`}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
        </section>
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">02 / Selected work</p>
              <h2>Projects</h2>
            </div>
            <span>{data.projects.length} items</span>
          </div>
          <form className="admin-form admin-project-form" onSubmit={addProject}>
            <input
              value={projectForm.title}
              onChange={(event) =>
                setProjectForm({ ...projectForm, title: event.target.value })
              }
              placeholder="Project title"
            />
            <input
              value={projectForm.type}
              onChange={(event) =>
                setProjectForm({ ...projectForm, type: event.target.value })
              }
              placeholder="Category"
            />
            <input
              value={projectForm.image}
              onChange={(event) =>
                setProjectForm({ ...projectForm, image: event.target.value })
              }
              placeholder="Image path, e.g. /assets/img/project1.jpg"
            />
            <input
              value={projectForm.url}
              onChange={(event) =>
                setProjectForm({ ...projectForm, url: event.target.value })
              }
              placeholder="Live project URL"
            />
            <button className="admin-add" type="submit">
              <Plus /> Add project
            </button>
          </form>
          <div className="admin-list">
            {data.projects.map((project, index) => (
              <div className="admin-row" key={`${project.title}-${index}`}>
                <div>
                  <strong>{project.title}</strong>
                  <span>{project.type}</span>
                </div>
                <button
                  onClick={() =>
                    updateData(
                      "projects",
                      data.projects.filter(
                        (_, itemIndex) => itemIndex !== index,
                      ),
                    )
                  }
                  aria-label={`Remove ${project.title}`}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
        </section>
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">03 / Milestones</p>
              <h2>Achievements</h2>
            </div>
            <span>{data.achievements.length} items</span>
          </div>
          <form
            className="admin-form admin-achievement-form"
            onSubmit={addAchievement}
          >
            <input
              value={achievementForm.title}
              onChange={(event) =>
                setAchievementForm({
                  ...achievementForm,
                  title: event.target.value,
                })
              }
              placeholder="Achievement title"
            />
            <input
              value={achievementForm.year}
              onChange={(event) =>
                setAchievementForm({
                  ...achievementForm,
                  year: event.target.value,
                })
              }
              placeholder="Year or label"
            />
            <textarea
              value={achievementForm.detail}
              onChange={(event) =>
                setAchievementForm({
                  ...achievementForm,
                  detail: event.target.value,
                })
              }
              placeholder="Short description"
            />
            <button className="admin-add" type="submit">
              <Plus /> Add achievement
            </button>
          </form>
          <div className="admin-list">
            {data.achievements.map((achievement, index) => (
              <div className="admin-row" key={`${achievement.title}-${index}`}>
                <div>
                  <strong>{achievement.title}</strong>
                  <span>{achievement.year}</span>
                </div>
                <button
                  onClick={() =>
                    updateData(
                      "achievements",
                      data.achievements.filter(
                        (_, itemIndex) => itemIndex !== index,
                      ),
                    )
                  }
                  aria-label={`Remove ${achievement.title}`}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function App() {
  const [portfolio, setPortfolio] = useState(loadPortfolioData);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [filter, setFilter] = useState("All");
  const [testimonial, setTestimonial] = useState(0);
  const [sent, setSent] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const filters = [
    "All",
    "Web experience",
    "Product design",
    "Web application",
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // useEffect(() => {
  //   fetch("/api/portfolio")
  //     .then((response) =>
  //       response.ok
  //         ? response.json()
  //         : Promise.reject(new Error("Database not configured")),
  //     )
  //     .then(setPortfolio)
  //     .catch(() => {});
  // }, []);

  if (window.location.pathname.startsWith("/admin")) {
    return <AdminPanel data={portfolio} setData={setPortfolio} />;
  }

  const visibleProjects =
    filter === "All"
      ? portfolio.projects
      : portfolio.projects.filter((project) => project.type === filter);
  const currentTestimonial = testimonials[testimonial];

  function submitForm(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get("name");
    const email = form.get("email");
    const project = form.get("project");
    window.location.href = `mailto:Baijnathkr1305@gmail.com?subject=Portfolio project from ${name}&body=${project}%0A%0AReply to: ${email}`;
    setSent(true);
    event.currentTarget.reset();
  }

  return (
    <div className={dark ? "dark" : ""}>
      <header className={`site-header ${scrolled ? "header-scrolled" : ""}`}>
        <a className="brand" href="#home">
          BK<span>.</span>
        </a>
        <button
          className="mobile-toggle"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={menuOpen ? "nav-open" : ""}>
          {navItems.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              onClick={() => setMenuOpen(false)}
            >
              {item}
            </a>
          ))}
          <button
            className="theme-toggle"
            aria-label="Toggle color theme"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </nav>
      </header>

      <main>
        <section id="home" className="hero page-section">
          <div className="hero-copy reveal-up">
            <p className="eyebrow">
              <span className="status-dot" /> Available for select projects
            </p>
            <h1>
              Building digital
              <br />
              <em>experiences</em> with
              <br />
              intent.
            </h1>
            <p className="hero-intro">
              I’m Baijnath, a full stack developer and UI/UX designer turning
              complex ideas into clear, considered web products.
            </p>
            <div className="role-list" aria-label="Specialties">
              <span>UI/UX Designer</span>
              <span>Frontend Developer</span>
              <span>MERN Stack Developer</span>
              <span>Java Full Stack Developer</span>
            </div>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">
                Explore my work <ArrowDownRight />
              </a>
              <a className="text-link" href="#contact">
                Let’s talk <ArrowRight />
              </a>
            </div>
          </div>
          <div className="hero-art reveal-fade">
            <div className="art-ring ring-one" />
            <div className="art-ring ring-two" />
            <div className="art-card">
              <img src={ProfileImage} alt="Baijnath Kumar" />
              <span>
                Full Stack
                <br />
                developer
              </span>
            </div>
            <div className="art-note">
              Based in
              <br />
              <strong>Jharkhand, IN</strong>
            </div>
            <Sparkles className="sparkle" />
          </div>
          <div className="hero-meta">
            <span>01 — 05</span>
            <span>
              Scroll to discover <ArrowDownRight />
            </span>
          </div>
        </section>

        <section className="marquee" aria-label="Specialties">
          <div>
            DESIGN <i>✳</i> DEVELOP <i>✳</i> DELIVER <i>✳</i> DESIGN <i>✳</i>{" "}
            DEVELOP <i>✳</i> DELIVER <i>✳</i>
          </div>
        </section>

        <section id="skills" className="page-section content-section">
          <SectionHeading
            eyebrow="01 / Toolkit"
            title="The tools behind the work."
          />
          <div className="skill-layout">
            <div className="section-aside">
              <p>
                Good work is rarely about a single technology. It’s about
                choosing the right tools to make the experience feel effortless.
              </p>
              <span className="aside-mark">✳</span>
            </div>
            <div className="skill-grid">
              {portfolio.skills.map(([name, level, icon]) => (
                <div className="skill-item" key={name}>
                  <div className="skill-icon">
                    {icon || skillIcons[name] ? (
                      <img src={icon || skillIcons[name]} alt="" />
                    ) : (
                      <span className="skill-fallback">
                        {name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <strong>{name}</strong>
                    <small>{level}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="journey" className="page-section dark-section">
          <div className="content-section">
            <SectionHeading
              eyebrow="02 / The path so far"
              title="A curious mind, always moving."
              dark
            />
            <div className="journey-grid">
              <div>
                <GraduationCap className="feature-icon" />
                <p className="eyebrow">Education</p>
                <h3>B.Tech in Computer Science Engineering</h3>
                <p>A.P.J Abdul Kalam University</p>
                <span>2016 — 2020</span>
              </div>
              <div>
                <BriefcaseBusiness className="feature-icon" />
                <p className="eyebrow">Experience</p>
                <h3>UI/UX Designer → Full Stack Developer</h3>
                <p>
                  From shaping interfaces to building complete products across
                  the frontend and backend.
                </p>
                <span>2021 — Present</span>
              </div>
            </div>
          </div>
        </section>

        <section id="achievements" className="page-section content-section">
          <SectionHeading
            eyebrow="03 / Milestones"
            title="Progress worth sharing."
          />
          <div className="achievement-grid">
            {portfolio.achievements.map((achievement) => (
              <article
                className="achievement-card"
                key={`${achievement.title}-${achievement.year}`}
              >
                <span>{achievement.year}</span>
                <h3>{achievement.title}</h3>
                <p>{achievement.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="services" className="page-section content-section">
          <SectionHeading
            eyebrow="04 / What I do"
            title="From first sketch to final pixel."
          />
          <div className="service-grid">
            {[
              [
                "01",
                "UI/UX design",
                "Clear, human interfaces with the detail and polish your product deserves.",
                Palette,
              ],
              [
                "02",
                "Website development",
                "Responsive, accessible websites built around your brand, content, and goals.",
                Code2,
              ],
              [
                "03",
                "Web application development",
                "Useful, premium digital products built for real people and real workflows.",
                Sparkles,
              ],
              [
                "04",
                "Software development",
                "Reliable software solutions designed to solve complex business problems.",
                Code2,
              ],
              [
                "05",
                "Application development",
                "Scalable applications with thoughtful experiences across every screen.",
                Palette,
              ],
            ].map(([number, title, text, Icon]) => (
              <article className="service-card" key={number}>
                <span>{number}</span>
                <Icon />
                <h3>{title}</h3>
                <p>{text}</p>
                <ArrowUpRight />
              </article>
            ))}
          </div>
        </section>

        <section id="projects" className="page-section projects-section">
          <div className="content-section">
            <SectionHeading
              eyebrow="05 / Selected work"
              title="A few things I’ve made."
            />
            <div className="filter-row">
              {filters.map((item) => (
                <button
                  className={filter === item ? "filter-active" : ""}
                  key={item}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="project-grid">
              {visibleProjects.map((project) => (
                <article className="project-card" key={project.title}>
                  <div className="project-image">
                    <img src={project.image} alt={project.title} />
                    <span>{project.number}</span>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`View ${project.title}`}
                    >
                      <ExternalLink />
                    </a>
                  </div>
                  <p className="eyebrow">{project.type}</p>
                  <h3>{project.title}</h3>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="page-section quote-section">
          <div className="content-section">
            <SectionHeading
              eyebrow="05 / Kind words"
              title="People I’ve worked with."
            />
            <div className="quote-wrap">
              <span className="quote-mark">“</span>
              <blockquote>{currentTestimonial.quote}</blockquote>
              <div className="quote-footer">
                <div>
                  <strong>{currentTestimonial.name}</strong>
                  <span>{currentTestimonial.role}</span>
                </div>
                <div className="quote-controls">
                  <button
                    onClick={() =>
                      setTestimonial(
                        (testimonial - 1 + testimonials.length) %
                          testimonials.length,
                      )
                    }
                    aria-label="Previous testimonial"
                  >
                    ←
                  </button>
                  <span>
                    0{testimonial + 1} / 0{testimonials.length}
                  </span>
                  <button
                    onClick={() =>
                      setTestimonial((testimonial + 1) % testimonials.length)
                    }
                    aria-label="Next testimonial"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="contact-section page-section">
          <div className="content-section contact-layout">
            <div>
              <SectionHeading
                eyebrow="06 / Start a conversation"
                title="Have a good idea? Let’s make it real."
                dark
              />
              <p className="contact-copy">
                Tell me a little about what you’re building. I’ll get back to
                you with thoughts, questions, and a way forward.
              </p>
              <a
                className="contact-email"
                href="mailto:Baijnathkr1305@gmail.com"
              >
                Baijnathkr1305@gmail.com <ArrowUpRight />
              </a>
            </div>
            <form className="contact-form" onSubmit={submitForm}>
              <label>
                Name
                <input name="name" required placeholder="Your name" />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="you@email.com"
                />
              </label>
              <label>
                Project details
                <textarea
                  name="project"
                  required
                  placeholder="What are you working on?"
                />
              </label>
              <button className="button button-light" type="submit">
                Send inquiry <Send />
              </button>
              {sent && (
                <p className="sent-message">
                  <Check /> Opening your email client...
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer>
        <div className="content-section footer-inner">
          <a className="brand" href="#home">
            BK<span>.</span>
          </a>
          <p>© 2024 Baijnath Kumar. Crafted with care.</p>
          <div className="socials">
            <a
              href="https://github.com/Baijnath234"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <Globe2 />
            </a>
            <a
              href="https://www.linkedin.com/in/baijnath-kumar-5007351a3/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <Link2 />
            </a>
            <a
              href="/assets/pdf/Baijnath_Kumar_Resume_JavaFullStack.pdf"
              download="Baijnath_Kumar_Resume_JavaFullStack.pdf"
              type="application/pdf"
              aria-label="Download resume"
            >
              <Download />
            </a>
            <a className="admin-link" href="/admin">
              Admin
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ArrowUpRight() {
  return <ArrowRight className="arrow-up-right" />;
}

export default App;

const rootElement = document.getElementById("root");
const root = globalThis.__portfolioRoot || createRoot(rootElement);
globalThis.__portfolioRoot = root;
root.render(<App />);
