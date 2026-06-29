import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FiCornerDownLeft } from "react-icons/fi";
import "./styles.css";

const tracks = [
    {
        artist: "Kavinsky",
        song: "Odd Look ft. The Weeknd",
        url: "https://katiebaca.com/tutorial/odd-look.mp3"
    }
];

export default function Play() {
    const playerRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        const root = playerRef.current;
        const canvas = canvasRef.current;

        if (!root || !canvas) {
            return undefined;
        }

        const find = (selector) => root.querySelector(selector);

        const Framer = {
            countTicks: 360,
            frequencyData: [],
            tickSize: 10,
            PI: 360,
            index: 0,
            loadingAngle: 0,

            init(scene) {
                this.canvas = canvas;
                this.scene = scene;
                this.context = scene.context;
                this.configure();
            },

            configure() {
                this.maxTickSize = this.tickSize * 9 * this.scene.scaleCoef;
                this.countTicks = 360 * this.scene.scaleCoef;
            },

            draw() {
                this.drawTicks();
                this.drawEdging();
            },

            drawTicks() {
                this.context.save();
                this.context.beginPath();
                this.context.lineWidth = 1;
                this.ticks = this.getTicks(this.countTicks, this.tickSize, [0, 90]);

                for (let i = 0, len = this.ticks.length; i < len; ++i) {
                    const tick = this.ticks[i];
                    this.drawTick(tick.x1, tick.y1, tick.x2, tick.y2);
                }

                this.context.restore();
            },

            drawTick(x1, y1, x2, y2) {
                const dx1 = Math.trunc(this.scene.cx + x1);
                const dy1 = Math.trunc(this.scene.cy + y1);
                const dx2 = Math.trunc(this.scene.cx + x2);
                const dy2 = Math.trunc(this.scene.cy + y2);
                const gradient = this.context.createLinearGradient(dx1, dy1, dx2, dy2);

                gradient.addColorStop(0, "#FE4365");
                gradient.addColorStop(0.6, "#FE4365");
                gradient.addColorStop(1, "#F5F5F5");

                this.context.beginPath();
                this.context.strokeStyle = gradient;
                this.context.lineWidth = 2;
                this.context.moveTo(this.scene.cx + x1, this.scene.cy + y1);
                this.context.lineTo(this.scene.cx + x2, this.scene.cy + y2);
                this.context.stroke();
            },

            setLoadingPercent(percent) {
                this.loadingAngle = percent * 2 * Math.PI;
            },

            drawEdging() {
                this.context.save();
                this.context.beginPath();
                this.context.strokeStyle = "rgba(254, 67, 101, 0.5)";
                this.context.lineWidth = 1;

                const offset = Tracker.lineWidth / 2;
                this.context.moveTo(
                    this.scene.padding + 2 * this.scene.radius - Tracker.innerDelta - offset,
                    this.scene.padding + this.scene.radius
                );
                this.context.arc(
                    this.scene.cx,
                    this.scene.cy,
                    this.scene.radius - Tracker.innerDelta - offset,
                    0,
                    this.loadingAngle,
                    false
                );

                this.context.stroke();
                this.context.restore();
            },

            getTicks(count, size, animationParams) {
                const ticks = this.getTickPoints(count);
                const marks = [];
                const lesser = 160;
                const allScales = [];

                for (let i = 0, len = ticks.length; i < len; ++i) {
                    const coef = 1 - i / (len * 2.5);
                    let delta = ((this.frequencyData[i] || 0) - lesser * coef) * this.scene.scaleCoef;

                    if (delta < 0) {
                        delta = 0;
                    }

                    const tick = ticks[i];
                    let k;

                    if (animationParams[0] <= tick.angle && tick.angle <= animationParams[1]) {
                        k = this.scene.radius / (this.scene.radius - this.getSize(tick.angle, animationParams[0], animationParams[1]) - delta);
                    } else {
                        k = this.scene.radius / (this.scene.radius - (size + delta));
                    }

                    const x1 = tick.x * (this.scene.radius - size);
                    const y1 = tick.y * (this.scene.radius - size);
                    const x2 = x1 * k;
                    const y2 = y1 * k;

                    marks.push({ x1, y1, x2, y2 });

                    if (i < 20) {
                        let scale = delta / 50;
                        scale = scale < 1 ? 1 : scale;
                        allScales.push(scale);
                    }
                }

                const sum = allScales.reduce((pv, cv) => pv + cv, 0) / allScales.length;
                this.canvas.style.transform = `scale(${sum || 1})`;

                return marks;
            },

            getSize(angle, left, right) {
                const middle = (right - left) / 2;
                const x = angle - left;

                if (x === middle) {
                    return this.maxTickSize;
                }

                const distance = Math.abs(middle - x);
                const value = 70 * Math.sqrt(1 / distance);

                if (value > this.maxTickSize) {
                    return this.maxTickSize - distance;
                }

                return Math.max(this.tickSize, value);
            },

            getTickPoints(count) {
                const coords = [];
                const step = this.PI / count;

                for (let deg = 0; deg < this.PI; deg += step) {
                    const rad = deg * Math.PI / (this.PI / 2);
                    coords.push({ x: Math.cos(rad), y: -Math.sin(rad), angle: deg });
                }

                return coords;
            }
        };

        const Tracker = {
            innerDelta: 20,
            lineWidth: 7,
            prevAngle: 0.5,
            angle: 0,
            animationCount: 10,
            pressButton: false,

            init(scene) {
                this.scene = scene;
                this.context = scene.context;
                this.initHandlers();
            },

            initHandlers() {
                this.handleMouseDown = (event) => {
                    if (this.isInsideOfSmallCircle(event) || this.isOusideOfBigCircle(event)) {
                        return;
                    }

                    this.prevAngle = this.angle;
                    this.pressButton = true;
                    this.stopAnimation();
                    this.calculateAngle(event, true);
                };

                this.handleMouseUp = () => {
                    if (!this.pressButton) {
                        return;
                    }

                    this.seekInterval = window.setInterval(() => {
                        if (!this.animatedInProgress) {
                            this.pressButton = false;
                            Player.seekByAngle(this.angle);
                            window.clearInterval(this.seekInterval);
                        }
                    }, 100);
                };

                this.handleMouseMove = (event) => {
                    if (this.animatedInProgress) {
                        return;
                    }

                    if (this.pressButton && this.scene.inProcess()) {
                        this.calculateAngle(event);
                    }
                };

                this.scene.canvas.addEventListener("mousedown", this.handleMouseDown);
                window.addEventListener("mouseup", this.handleMouseUp);
                window.addEventListener("mousemove", this.handleMouseMove);
            },

            destroy() {
                this.scene.canvas.removeEventListener("mousedown", this.handleMouseDown);
                window.removeEventListener("mouseup", this.handleMouseUp);
                window.removeEventListener("mousemove", this.handleMouseMove);
                window.clearTimeout(this.animateId);
                window.clearInterval(this.seekInterval);
            },

            isInsideOfSmallCircle(event) {
                const x = Math.abs(event.pageX - this.scene.cx - this.scene.coord.left);
                const y = Math.abs(event.pageY - this.scene.cy - this.scene.coord.top);

                return Math.sqrt(x * x + y * y) < this.scene.radius - 3 * this.innerDelta;
            },

            isOusideOfBigCircle(event) {
                return Math.abs(event.pageX - this.scene.cx - this.scene.coord.left) > this.scene.radius ||
                    Math.abs(event.pageY - this.scene.cy - this.scene.coord.top) > this.scene.radius;
            },

            draw() {
                const duration = Player.getDuration();

                if (!duration) {
                    return;
                }

                if (!this.pressButton) {
                    this.angle = Player.getCurrentTime() / duration * 2 * Math.PI || 0;
                }

                this.drawArc();
            },

            drawArc() {
                this.context.save();
                this.context.strokeStyle = "rgba(254, 67, 101, 0.8)";
                this.context.beginPath();
                this.context.lineWidth = this.lineWidth;

                this.r = this.scene.radius - (this.innerDelta + this.lineWidth / 2);
                this.context.arc(
                    this.scene.radius + this.scene.padding,
                    this.scene.radius + this.scene.padding,
                    this.r,
                    0,
                    this.angle,
                    false
                );
                this.context.stroke();
                this.context.restore();
            },

            calculateAngle(event, animatedInProgress) {
                this.animatedInProgress = animatedInProgress;
                this.mx = event.pageX;
                this.my = event.pageY;
                this.angle = Math.atan((this.my - this.scene.cy - this.scene.coord.top) / (this.mx - this.scene.cx - this.scene.coord.left));

                if (this.mx < this.scene.cx + this.scene.coord.left) {
                    this.angle = Math.PI + this.angle;
                }

                if (this.angle < 0) {
                    this.angle += 2 * Math.PI;
                }

                if (animatedInProgress) {
                    this.startAnimation();
                } else {
                    this.prevAngle = this.angle;
                }
            },

            startAnimation() {
                const angle = this.angle;
                const length = Math.abs(this.angle) - Math.abs(this.prevAngle);
                const step = length / this.animationCount;
                let index = 0;

                const animate = () => {
                    this.angle += step;

                    if (++index === this.animationCount) {
                        this.angle = angle;
                        this.prevAngle = angle;
                        this.animatedInProgress = false;
                    } else {
                        this.animateId = window.setTimeout(animate, 20);
                    }
                };

                this.angle = this.prevAngle;
                this.animateId = window.setTimeout(animate, 20);
            },

            stopAnimation() {
                window.clearTimeout(this.animateId);
                this.animatedInProgress = false;
            }
        };

        const Scene = {
            padding: 120,
            minSize: 740,
            optimiseHeight: 982,
            _inProcess: false,

            init() {
                this.canvasConfigure();
                this.initHandlers();

                Framer.init(this);
                Tracker.init(this);
                Controls.init(this);

                this.startRender();
            },

            canvasConfigure() {
                this.canvas = canvas;
                this.context = this.canvas.getContext("2d");
                this.context.strokeStyle = "#FE4365";
                this.calculateSize();
            },

            calculateSize() {
                this.scaleCoef = Math.max(0.5, 740 / this.optimiseHeight);

                const size = this.minSize;
                this.canvas.setAttribute("width", size);
                this.canvas.setAttribute("height", size);

                this.width = size;
                this.height = size;
                this.radius = (size - this.padding * 2) / 2;
                this.cx = this.radius + this.padding;
                this.cy = this.radius + this.padding;
                this.coord = this.canvas.getBoundingClientRect();
            },

            initHandlers() {
                this.handleResize = () => {
                    this.canvasConfigure();
                    Framer.configure();
                    this.render();
                };

                window.addEventListener("resize", this.handleResize);
            },

            render() {
                this.animationFrame = window.requestAnimationFrame(() => {
                    this.clear();
                    this.draw();

                    if (this._inProcess) {
                        this.render();
                    }
                });
            },

            clear() {
                this.context.clearRect(0, 0, this.width, this.height);
            },

            draw() {
                Player.updateFrequencyData();
                Framer.draw();
                Tracker.draw();
                Controls.draw();
            },

            startRender() {
                this._inProcess = true;
                this.render();
            },

            stopRender() {
                this._inProcess = false;
                window.cancelAnimationFrame(this.animationFrame);
                window.removeEventListener("resize", this.handleResize);
            },

            inProcess() {
                return this._inProcess;
            }
        };

        const Controls = {
            playing: false,

            init(scene) {
                this.scene = scene;
                this.context = scene.context;
                this.playButton = find(".play");
                this.pauseButton = find(".pause");
                this.soundButton = find(".soundControl");
                this.prevSongButton = find(".prevSong");
                this.nextSongButton = find(".nextSong");
                this.timeControl = find(".time");
                this.initHandlers();
            },

            initHandlers() {
                this.handlePlay = () => {
                    this.playButton.style.display = "none";
                    this.pauseButton.style.display = "inline-block";
                    Player.play();
                    this.playing = true;
                };

                this.handlePause = () => {
                    this.playButton.style.display = "inline-block";
                    this.pauseButton.style.display = "none";
                    Player.pause();
                    this.playing = false;
                };

                this.handleSound = () => {
                    if (this.soundButton.classList.contains("disable")) {
                        this.soundButton.classList.remove("disable");
                        Player.unmute();
                    } else {
                        this.soundButton.classList.add("disable");
                        Player.mute();
                    }
                };

                this.handlePrev = () => {
                    Player.prevTrack();

                    if (this.playing) {
                        Player.play();
                    }
                };

                this.handleNext = () => {
                    Player.nextTrack();

                    if (this.playing) {
                        Player.play();
                    }
                };

                this.playButton.addEventListener("mouseup", this.handlePlay);
                this.pauseButton.addEventListener("mouseup", this.handlePause);
                this.soundButton.addEventListener("mouseup", this.handleSound);
                this.prevSongButton.addEventListener("mouseup", this.handlePrev);
                this.nextSongButton.addEventListener("mouseup", this.handleNext);
                this.timeInterval = window.setInterval(() => this.updateTime(), 300);
            },

            destroy() {
                this.playButton.removeEventListener("mouseup", this.handlePlay);
                this.pauseButton.removeEventListener("mouseup", this.handlePause);
                this.soundButton.removeEventListener("mouseup", this.handleSound);
                this.prevSongButton.removeEventListener("mouseup", this.handlePrev);
                this.nextSongButton.removeEventListener("mouseup", this.handleNext);
                window.clearInterval(this.timeInterval);
            },

            updateTime() {
                const rawTime = Math.trunc(Player.getCurrentTime() || 0);
                const secondsInMin = 60;
                let min = Math.trunc(rawTime / secondsInMin);
                let seconds = rawTime - min * secondsInMin;

                if (min < 10) {
                    min = `0${min}`;
                }

                if (seconds < 10) {
                    seconds = `0${seconds}`;
                }

                this.timeControl.textContent = `${min}:${seconds}`;
            },

            draw() {
                if (!Tracker.r) {
                    return;
                }

                this.drawPic();
            },

            drawPic() {
                this.context.save();
                this.context.beginPath();
                this.context.fillStyle = "rgba(254, 67, 101, 0.85)";
                this.context.lineWidth = 1;

                let x = Tracker.r / Math.sqrt(Math.pow(Math.tan(Tracker.angle), 2) + 1);
                let y = Math.sqrt(Tracker.r * Tracker.r - x * x);
                const quadrant = this.getQuadrant();

                if (quadrant === 2) {
                    x = -x;
                }

                if (quadrant === 3) {
                    x = -x;
                    y = -y;
                }

                if (quadrant === 4) {
                    y = -y;
                }

                this.context.arc(this.scene.radius + this.scene.padding + x, this.scene.radius + this.scene.padding + y, 10, 0, Math.PI * 2, false);
                this.context.fill();
                this.context.restore();
            },

            getQuadrant() {
                if (0 <= Tracker.angle && Tracker.angle < Math.PI / 2) {
                    return 1;
                }

                if (Math.PI / 2 <= Tracker.angle && Tracker.angle < Math.PI) {
                    return 2;
                }

                if (Math.PI < Tracker.angle && Tracker.angle < Math.PI * 3 / 2) {
                    return 3;
                }

                if (Math.PI * 3 / 2 <= Tracker.angle && Tracker.angle <= Math.PI * 2) {
                    return 4;
                }

                return 1;
            }
        };

        const Player = {
            currentSongIndex: 0,

            init() {
                this.audio = new Audio();
                this.audio.crossOrigin = "anonymous";
                this.audio.preload = "auto";

                window.AudioContext = window.AudioContext || window.webkitAudioContext;

                if (window.AudioContext) {
                    this.context = new window.AudioContext();
                    this.context.suspend && this.context.suspend();
                    this.analyser = this.context.createAnalyser();
                    this.analyser.smoothingTimeConstant = 0.6;
                    this.analyser.fftSize = 2048;
                    this.gainNode = this.context.createGain();

                    try {
                        this.source = this.context.createMediaElementSource(this.audio);
                        this.source.connect(this.gainNode);
                        this.gainNode.connect(this.analyser);
                        this.analyser.connect(this.context.destination);
                    } catch (error) {
                        Framer.setLoadingPercent(1);
                    }
                }

                this.loadTrack(0);
                Framer.setLoadingPercent(1);
                Scene.init();
            },

            loadTrack(index) {
                const track = tracks[index];
                const artist = find(".song .artist");
                const name = find(".song .name");

                artist.textContent = track.artist;
                name.textContent = track.song;
                this.currentSongIndex = index;
                this.audio.src = track.url;
                this.audio.load();
            },

            nextTrack() {
                this.currentSongIndex += 1;

                if (this.currentSongIndex === tracks.length) {
                    this.currentSongIndex = 0;
                }

                this.loadTrack(this.currentSongIndex);
            },

            prevTrack() {
                this.currentSongIndex -= 1;

                if (this.currentSongIndex < 0) {
                    this.currentSongIndex = tracks.length - 1;
                }

                this.loadTrack(this.currentSongIndex);
            },

            play() {
                this.context && this.context.resume && this.context.resume();
                this.audio.play().catch(() => {});
            },

            pause() {
                this.audio.pause();
            },

            mute() {
                this.audio.muted = true;

                if (this.gainNode) {
                    this.gainNode.gain.value = 0;
                }
            },

            unmute() {
                this.audio.muted = false;

                if (this.gainNode) {
                    this.gainNode.gain.value = 1;
                }
            },

            seekByAngle(angle) {
                const duration = this.getDuration();

                if (!duration) {
                    return;
                }

                this.audio.currentTime = angle / (2 * Math.PI) * duration;
            },

            getCurrentTime() {
                return this.audio ? this.audio.currentTime : 0;
            },

            getDuration() {
                return this.audio && Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
            },

            updateFrequencyData() {
                if (!this.analyser) {
                    return;
                }

                Framer.frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
                this.analyser.getByteFrequencyData(Framer.frequencyData);
            },

            destroy() {
                this.pause();
                this.audio.removeAttribute("src");
                this.audio.load();

                if (this.source) {
                    this.source.disconnect();
                }

                if (this.gainNode) {
                    this.gainNode.disconnect();
                }

                if (this.analyser) {
                    this.analyser.disconnect();
                }

                if (this.context && this.context.close) {
                    this.context.close();
                }
            }
        };

        Player.init();

        return () => {
            Scene.stopRender();
            Tracker.destroy();
            Controls.destroy();
            Player.destroy();
        };
    }, []);

    return (
        <>
            <Link className="back-link" to="/alunos">
                <FiCornerDownLeft size={25} color="#17202a" />
                Retornar
            </Link>

            <div ref={playerRef} className="player">
                <canvas ref={canvasRef}></canvas>

                <div className="song">
                    <div className="artist">Kavinsky</div>
                    <div className="name">Odd Look ft. The Weeknd</div>
                </div>

                <div className="playarea">
                    <div className="prevSong"></div>
                    <div className="play"></div>
                    <div className="pause"></div>
                    <div className="nextSong"></div>
                </div>

                <div className="soundControl"></div>
                <div className="time">00:00</div>
            </div>
        </>
    );
}
