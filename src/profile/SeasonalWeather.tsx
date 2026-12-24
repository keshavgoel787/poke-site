import { useEffect, useRef, useState } from 'react';
import type { useLocalSky } from './useLocalSky';

export function weatherAt(date: Date): keyof typeof counts | 'clear' {
  const month = date.getMonth();
  const slot = date.getMinutes() % 5;
  if (slot === 4) return 'clear';
  if (month < 2 || month === 11) return 'snow';
  if (month >= 8) return 'leaves';
  if (slot === 2) return 'rain';
  return month < 5 ? 'petals' : 'clouds';
}

type Sky = ReturnType<typeof useLocalSky>;
const counts = { petals: 55, clouds: 7, rain: 230, leaves: 42, snow: 125 };
const speeds = { petals: 9, clouds: 0, rain: 128, leaves: 12, snow: 11 };
const random = (i: number) => Math.abs(Math.sin(i * 323.4) * 12854) % 1;

function draw(g: CanvasRenderingContext2D, mode: keyof typeof counts, sky: Sky, t: number) {
  const { width: w, height: h } = g.canvas;
  const night = sky === 'night';
  g.clearRect(0, 0, w, h);
  function dot(x: number, y: number, color: string, a = 1, b = 1) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), a, b);
  }

  const n = counts[mode];
  for (let i = 0; i < n; i++) {
    const a = random(i + 19),
      b = random(i + 74),
      v = random(i + 32),
      speed = speeds[mode] * (0.65 + v);
    const y = mode === 'clouds' ? 7 + b * h * 0.37 : ((b * h + t * speed) % (h + 12)) - 6;
    const span = w + 55;
    const drift = t * (mode === 'clouds' ? 3 + v * 4 : mode === 'rain' ? -18 : 4);
    const sway = mode === 'rain' || mode === 'clouds' ? 0 : Math.sin(t * (1 + v) + i) * 6;
    const x = (((a * span + drift + sway) % span + span) % span) - 28;
    if (mode === 'petals') {
      const pink = i % 2 ? '#ff92b0' : '#ffc1d3';
      dot(x, y + 1, '#cb628b', 2);
      dot(x, y, pink, 2);
      if (Math.sin(t * 3 + i) > 0) {
        dot(x + 1, y - 1, '#fff3ed', 2);
        dot(x + 2, y, pink);
      }
    } else if (mode === 'clouds') {
      const shade = night ? '#424e89' : sky === 'day' ? '#bcd9ec' : '#de9ca9',
        white = night ? '#6474ad' : sky === 'day' ? '#fff9ec' : '#ffd6b2';
      dot(x, y, shade, 26, 3);
      dot(x + 3, y + 3, shade, 19);
      dot(x + 1, y - 1, white, 24, 2);
      dot(x + 4, y - 3, white, 16, 3);
      dot(x + 7, y - 5, white, 10, 2);
      dot(x + 9, y - 6, white, 6);
      dot(x + 18, y - 2, white, 4, 2);
    } else if (mode === 'rain') {
      dot(x, y, '#a6daffc9', 1, 3);
      dot(x - 1, y + 3, '#cff5ffad', 1, 2);
    } else if (mode === 'leaves') {
      const d = Math.sin(t * 2 + i) > 0 ? 1 : -1;
      dot(x, y, '#933f24', 1, 4);
      dot(x - 1, y, i % 2 ? '#fa8c2c' : '#ffc52e', 3, 2);
      dot(x + d, y - 1, '#ffd56b');
      dot(x - d, y + 2, '#cd4424', 2);
    } else {
      dot(x, y, '#fff');
      if (i % 5 === 0) {
        dot(x - 1, y, '#e2f6ff', 3);
        dot(x, y - 1, '#fff', 1, 3);
      }
    }
  }
}

export function SeasonalWeather({ sky, reducedMotion }: { sky: Sky; reducedMotion: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [weather, setWeather] = useState(() => weatherAt(new Date()));
  useEffect(() => {
    if (reducedMotion) return;
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      if (document.hidden) {
        setWeather('clear');
        return;
      }
      const now = new Date();
      setWeather(weatherAt(now));
      timer = window.setTimeout(sync, 60000 - now.getSeconds() * 1000 - now.getMilliseconds());
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || weather === 'clear' || !window.CanvasRenderingContext2D) return;
    const g = canvas.current?.getContext('2d');
    if (!g) return;
    const paint = () => draw(g, weather, sky, performance.now() / 1000);
    const resize = () => {
      g.canvas.width = Math.ceil(window.innerWidth / 3);
      g.canvas.height = Math.ceil(window.innerHeight / 3);
      paint();
    };
    resize();
    window.addEventListener('resize', resize);
    const timer = window.setInterval(paint, 1000 / 18);
    return () => {
      window.removeEventListener('resize', resize);
      window.clearInterval(timer);
    };
  }, [sky, weather, reducedMotion]);
  return reducedMotion || weather === 'clear' ? null : (
    <canvas className="weather" ref={canvas} data-weather={weather} aria-hidden="true" />
  );
}
