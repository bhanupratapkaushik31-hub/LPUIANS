import React from "react";

export function getToolBrandLogo(name: string, className = "h-8 w-8") {
  const normName = name.toLowerCase().trim();

  // Git
  if (normName === "git") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#F05032">
        <path d="M23.384 11.233L12.767.616a1.2 1.2 0 00-1.696 0L9.29 2.398l3.4 3.4a1.8 1.8 0 012.39 2.39l3.4 3.4a1.8 1.8 0 010 2.536 1.8 1.8 0 01-2.536 0L12.54 10.73a1.8 1.8 0 01-2.39-2.39L6.75 4.94 1.233 10.46a1.2 1.2 0 000 1.696l10.617 10.617a1.2 1.2 0 001.696 0L23.384 12.93a1.2 1.2 0 000-1.697zm-5.068 4.298a1.2 1.2 0 110-2.4 1.2 1.2 0 010 2.4zM9.47 9.47a1.2 1.2 0 111.696-1.696 1.2 1.2 0 01-1.696 1.696zm3.366 5.866a1.2 1.2 0 110-2.4 1.2 1.2 0 010 2.4z"/>
      </svg>
    );
  }

  // GitHub
  if (normName.includes("github") && !normName.includes("copilot")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"/>
      </svg>
    );
  }

  // VS Code
  if (normName.includes("vscode") || normName.includes("code") || normName.includes("visual studio")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#007ACC">
        <path d="M23.905 6.136a1.144 1.144 0 00-.332-.782L19.296.861a1.144 1.144 0 00-.782-.332 1.142 1.142 0 00-.782.332l-9.354 8.766-4.63-3.6a1.143 1.143 0 00-1.616.223l-1.8 2.308a1.145 1.145 0 00.223 1.616l4.63 3.6-4.63 3.6a1.144 1.144 0 00-.223 1.616l1.8 2.308c.382.49.1.13.1.13a1.144 1.144 0 001.516.093l4.63-3.6 9.354 8.766a1.142 1.142 0 00.782.332 1.144 1.144 0 00.782-.332l4.277-4.493a1.144 1.144 0 00.332-.782V6.918a1.144 1.144 0 00-.332-.782zM19.167 17.5l-5.625-4.218 5.625-4.219V17.5z"/>
      </svg>
    );
  }

  // Postman
  if (normName.includes("postman")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#FF6C37">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15.5c0 .83-.67 1.5-1.5 1.5S10 18.33 10 17.5V11c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v6.5zm-1.5-9C10.67 8.5 10 7.83 10 7s.67-1.5 1.5-1.5S13 6.17 13 7s-.67 1.5-1.5 1.5z"/>
      </svg>
    );
  }

  // Docker
  if (normName.includes("docker")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#2496ED">
        <path d="M13.983 11.078h2.119c.102 0 .186-.083.186-.185V8.99c0-.102-.084-.186-.186-.186h-2.119c-.103 0-.186.084-.186.186v1.903c0 .102.083.185.186.185zM11.261 11.078h2.119c.102 0 .185-.083.185-.185V8.99c0-.102-.083-.186-.185-.186h-2.119c-.103 0-.186.084-.186.186v1.903c0 .102.083.185.186.185zM11.261 8.402h2.119c.102 0 .185-.083.185-.186V6.313c0-.102-.083-.186-.185-.186h-2.119c-.103 0-.186.084-.186.186v1.903c0 .103.083.186.186.186zM8.577 11.078h2.119c.102 0 .185-.083.185-.185V8.99c0-.102-.083-.186-.185-.186H8.577c-.102 0-.186.084-.186.186v1.903c0 .102.084.185.186.185zM8.577 8.402h2.119c.102 0 .185-.083.185-.186V6.313c0-.102-.083-.186-.185-.186H8.577c-.102 0-.186.084-.186.186v1.903c0 .103.084.186.186.186zM5.893 11.078h2.119c.102 0 .185-.083.185-.185V8.99c0-.102-.083-.186-.185-.186H5.893c-.102 0-.186.084-.186.186v1.903c0 .102.084.185.186.185zM2.933 11.078h2.12c.102 0 .185-.083.185-.185V8.99c0-.102-.083-.186-.185-.186h-2.12c-.102 0-.186.084-.186.186v1.903c0 .102.084.185.186.185zM22.399 12.016c-.056-.474-.472-.816-.94-.816h-4.321c-.103 0-.186.084-.186.186v1.903c0 .102.083.185.186.185h2.12c.102 0 .185-.083.185-.185v-1.12h2.136c.216 0 .393.177.393.394v4.06c0 1.34-1.09 2.428-2.428 2.428h-3.41a12.87 12.87 0 01-7.147-2.164H5.328a6.38 6.38 0 01-6.38-6.38v-.5c0-.1.083-.186.185-.186H2.93c.102 0 .186.084.186.186v1.903c0 .102.084.185.186.185h2.119c.103 0 .186-.083.186-.185v-1.903c0-.102-.083-.186-.186-.186H3.342c.489-1.986 2.3-3.473 4.46-3.473h12.593c.758 0 1.488.358 1.942.973.454.615.526 1.41.196 2.084z"/>
      </svg>
    );
  }

  // Linux
  if (normName.includes("linux")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#FCC624">
        <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 14.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm-.5-4a1 1 0 01-1-1v-4a1 1 0 012 0v4a1 1 0 01-1 1z"/>
      </svg>
    );
  }

  // GitHub Copilot
  if (normName.includes("copilot")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#8A2BE2">
        <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 13.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm-.25-3.75l-1.5-1.5a.75.75 0 011.06-1.06l.97.97.97-.97a.75.75 0 111.06 1.06l-1.5 1.5a.75.75 0 01-1.06 0z"/>
      </svg>
    );
  }

  // ChatGPT
  if (normName.includes("chatgpt")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#10A37F">
        <path d="M20.5 11H13V3.5a1.5 1.5 0 00-3 0V11H2.5a1.5 1.5 0 000 3H10v7.5a1.5 1.5 0 003 0V14h7.5a1.5 1.5 0 000-3z"/>
      </svg>
    );
  }

  // Claude
  if (normName.includes("claude")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#D97706">
        <path d="M12 2L2 22h20L12 2zm0 4.5l6.5 13H5.5L12 6.5z"/>
      </svg>
    );
  }

  // Gemini
  if (normName.includes("gemini")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#1A73E8">
        <path d="M12 2l2.4 7.2L22 11.6l-7.6 2.4L12 22l-2.4-7.6L2 11.6l7.6-2.4L12 2z"/>
      </svg>
    );
  }

  // Antigravity
  if (normName.includes("antigravity")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#00E5FF">
        <path d="M12 22a10 10 0 1110-10 10 10 0 01-10 10zm-3-9h6v-2H9v2zm0-4h6V7H9v2z"/>
      </svg>
    );
  }

  // Perplexity
  if (normName.includes("perplexity")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#20B2AA">
        <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 14.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm-.25-3.75l-1.5-1.5a.75.75 0 011.06-1.06l.97.97.97-.97a.75.75 0 111.06 1.06l-1.5 1.5a.75.75 0 01-1.06 0z"/>
      </svg>
    );
  }

  // Figma
  if (normName.includes("figma")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#F24E1E">
        <path d="M12 2a4 4 0 00-4 4v4h4V6a4 4 0 00-4-4zm-4 8a4 4 0 000 8h4v-8H8zm8-8a4 4 0 00-4 4v4h4V6a4 4 0 00-4-4zm0 8a4 4 0 00-4 4v4h4v-8a4 4 0 000-4zM8 18a4 4 0 004 4v-4H8z"/>
      </svg>
    );
  }

  // Canva
  if (normName.includes("canva")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="#00C4CC">
        <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 14.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm-.25-3.75l-1.5-1.5a.75.75 0 011.06-1.06l.97.97.97-.97a.75.75 0 111.06 1.06l-1.5 1.5a.75.75 0 01-1.06 0z"/>
      </svg>
    );
  }

  // Notion
  if (normName.includes("notion")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M4.5 3A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0019.5 3h-15zm10.5 4.5h2.25v9H15v-9zm-4.5 1.5L12 12V7.5H9.75v9H12v-3.75l2.25 3.75h2.25l-3-5.25z"/>
      </svg>
    );
  }

  // Vercel
  if (normName.includes("vercel")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2l10 18H2L12 2z"/>
      </svg>
    );
  }

  // Fallback generic terminal icon
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="3" width="20" height="18" rx="2" ry="2"/>
      <path d="M6 8l4 4-4 4M12 16h6"/>
    </svg>
  );
}
