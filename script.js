document.addEventListener('DOMContentLoaded', () => {
    // Año actual en footer
    const anioEl = document.getElementById('anio-actual');
    if (anioEl) anioEl.textContent = new Date().getFullYear();

    // Control de vistas separadas:
    // Vista 'inicio' muestra Banner + Una alianza forjada bajo la Luna + Momentos Memorables.
    // Personajes, La Película y Test Guardián se muestran por separado al hacer clic en su botón o enlace.
    const vistas = {
        inicio: document.getElementById('vista-inicio'),
        personajes: document.getElementById('vista-personajes'),
        aventura: document.getElementById('vista-aventura'),
        quiz: document.getElementById('vista-quiz')
    };

    const mapaDestinoVista = {
        'inicio': { vista: 'inicio', ancla: null },
        'historia': { vista: 'inicio', ancla: 'historia' },
        'galeria': { vista: 'inicio', ancla: 'galeria' },
        'personajes': { vista: 'personajes', ancla: null },
        'aventura': { vista: 'aventura', ancla: null },
        'quiz': { vista: 'quiz', ancla: null }
    };

    function cambiarVista(claveDestino, anclaOpcional = null) {
        const config = mapaDestinoVista[claveDestino] || { vista: 'inicio', ancla: null };
        const nombreVista = config.vista;
        const ancla = anclaOpcional || config.ancla;

        Object.entries(vistas).forEach(([nombre, elem]) => {
            if (!elem) return;
            if (nombre === nombreVista) {
                elem.classList.remove('oculto');
            } else {
                elem.classList.add('oculto');
            }
        });

        document.querySelectorAll('.nav-links a[data-vista]').forEach(link => {
            link.classList.toggle('activo', link.dataset.vista === claveDestino);
        });

        if (ancla) {
            const targetEl = document.getElementById(ancla);
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
            }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.querySelectorAll('[data-vista]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            const destino = el.dataset.vista;
            const href = el.getAttribute('href');
            const ancla = href && href.startsWith('#') ? href.slice(1) : null;
            cambiarVista(destino, ancla);
        });
    });

    // Aviso flotante de búsqueda y control de nieve
    const aviso = document.getElementById('aviso-busqueda');
    let temporizadorAviso;

    function mostrarAviso(mensaje) {
        if (!aviso) return;
        aviso.textContent = mensaje;
        aviso.classList.add('visible');
        window.clearTimeout(temporizadorAviso);
        temporizadorAviso = window.setTimeout(() => aviso.classList.remove('visible'), 3200);
    }

    // 1. Buscador en la barra superior (busca y abre la vista correspondiente)
    const formulario = document.getElementById('form-busqueda');
    const campoBusqueda = document.getElementById('buscar');

    if (formulario && campoBusqueda) {
        formulario.addEventListener('submit', (evento) => {
            evento.preventDefault();
            const termino = campoBusqueda.value.trim().toLocaleLowerCase('es');
            document.querySelectorAll('.resaltado-busqueda').forEach((el) => el.classList.remove('resaltado-busqueda'));

            if (!termino) {
                mostrarAviso('Escribe algo para buscar en la página.');
                campoBusqueda.focus();
                return;
            }

            const candidatos = [...document.querySelectorAll('.vista-seccion h1, .vista-seccion h2, .vista-seccion h3, .vista-seccion p, .vista-seccion .character-card, .vista-seccion .moment-card')];
            const encontrado = candidatos.find((el) => el.textContent.toLocaleLowerCase('es').includes(termino));

            if (encontrado) {
                const vistaPadre = encontrado.closest('.vista-seccion');
                let claveVista = 'inicio';
                if (vistaPadre && vistaPadre.id === 'vista-personajes') claveVista = 'personajes';
                else if (vistaPadre && vistaPadre.id === 'vista-aventura') claveVista = 'aventura';
                else if (vistaPadre && vistaPadre.id === 'vista-quiz') claveVista = 'quiz';

                cambiarVista(claveVista);
                const destino = encontrado.closest('.character-card, .moment-card, section') || encontrado;
                window.setTimeout(() => {
                    destino.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    destino.classList.add('resaltado-busqueda');
                }, 80);
                mostrarAviso('Encontramos contenido relacionado con «' + campoBusqueda.value.trim() + '».');
            } else {
                mostrarAviso('No encontramos resultados para «' + campoBusqueda.value.trim() + '».');
            }
        });
    }

    // 2. Copos de nieve con mini resplandor suave y botón activar/desactivar
    const canvasNieve = document.getElementById('nieve-magica');
    const btnNieve = document.getElementById('toggle-nieve');
    let nieveActiva = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (canvasNieve) {
        const ctx = canvasNieve.getContext('2d');
        let ancho = (canvasNieve.width = window.innerWidth);
        let alto = (canvasNieve.height = window.innerHeight);

        window.addEventListener('resize', () => {
            ancho = canvasNieve.width = window.innerWidth;
            alto = canvasNieve.height = window.innerHeight;
        });

        const particulas = Array.from({ length: 55 }, (_, i) => ({
            x: Math.random() * ancho,
            y: Math.random() * alto,
            r: Math.random() * 2.6 + 1.1,
            vy: Math.random() * 0.65 + 0.25,
            vx: (Math.random() - 0.5) * 0.35,
            dorada: i % 5 === 0
        }));

        function animarNieve() {
            ctx.clearRect(0, 0, ancho, alto);
            if (nieveActiva) {
                for (const p of particulas) {
                    p.y += p.vy;
                    p.x += p.vx + Math.sin(p.y * 0.012) * 0.25;
                    if (p.y > alto + 8) { p.y = -8; p.x = Math.random() * ancho; }
                    if (p.x > ancho + 8) p.x = -8;
                    if (p.x < -8) p.x = ancho + 8;

                    ctx.save();
                    ctx.shadowBlur = p.dorada ? 9 : 7;
                    ctx.shadowColor = p.dorada ? 'rgba(246, 214, 167, 0.85)' : 'rgba(203, 238, 255, 0.85)';

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = p.dorada ? 'rgba(248, 222, 180, 0.82)' : 'rgba(255, 255, 255, 0.78)';
                    ctx.fill();
                    ctx.restore();
                }
            }
            requestAnimationFrame(animarNieve);
        }
        animarNieve();

        if (btnNieve) {
            btnNieve.setAttribute('aria-pressed', String(nieveActiva));
            canvasNieve.classList.toggle('pausada', !nieveActiva);
            btnNieve.addEventListener('click', () => {
                nieveActiva = !nieveActiva;
                btnNieve.setAttribute('aria-pressed', String(nieveActiva));
                canvasNieve.classList.toggle('pausada', !nieveActiva);
                mostrarAviso(nieveActiva ? 'Nieve mágica activada.' : 'Nieve mágica pausada.');
            });
        }
    }

    // 3. Giro de tarjetas de personajes (clic y teclado)
    document.querySelectorAll('.character-card').forEach(card => {
        card.addEventListener('click', () => {
            card.classList.toggle('flipped');
        });
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.classList.toggle('flipped');
            }
        });
    });

    // 4. Test Interactivo: ¿Qué Guardián eres?
    const preguntasQuiz = [
        {
            pregunta: '1. ¿Qué es lo que más valoras en una gran aventura?',
            opciones: [
                { texto: 'Divertirme, improvisar y hacer reír a los demás', guardian: 'jack' },
                { texto: 'Descubrir maravillas nuevas y liderar con valentía', guardian: 'norte' },
                { texto: 'Atesorar los recuerdos y cuidar de quienes quiero', guardian: 'tooth' },
                { texto: 'Mantener la calma, la esperanza y proteger los sueños', guardian: 'sandman' }
            ]
        },
        {
            pregunta: '2. ¿Cuál sería tu escenario mágico favorito?',
            opciones: [
                { texto: 'Un lago congelado bajo la luz de la luna llena', guardian: 'jack' },
                { texto: 'Un taller lleno de inventos, mapas y juguetes gigantes', guardian: 'norte' },
                { texto: 'Un jardín secreto lleno de flores y túneles primaverales', guardian: 'bunny' },
                { texto: 'Un cielo nocturno cruzado por ríos de arena dorada', guardian: 'sandman' }
            ]
        },
        {
            pregunta: '3. Ante un problema difícil, ¿cómo reaccionas?',
            opciones: [
                { texto: 'Busco una solución creativa que nadie esperaba', guardian: 'jack' },
                { texto: 'Actúo con rapidez, agilidad y determinación', guardian: 'bunny' },
                { texto: 'Organizo a todos con entusiasmo y empatía', guardian: 'tooth' },
                { texto: 'Confío en mi intuición y transmito serenidad', guardian: 'sandman' }
            ]
        },
        {
            pregunta: '4. ¿Qué palabra define mejor tu «centro»?',
            opciones: [
                { texto: 'Diversión y libertad', guardian: 'jack' },
                { texto: 'Maravilla y generosidad', guardian: 'norte' },
                { texto: 'Esperanza y renovación', guardian: 'bunny' },
                { texto: 'Recuerdos y ternura', guardian: 'tooth' }
            ]
        }
    ];

    const resultadosQuiz = {
        jack: {
            nombre: 'Jack Frost',
            centro: 'Tu Centro: La Diversión',
            img: 'imagenes/jack-frost.jpg',
            desc: 'Eres libre, ingenioso y tienes un espíritu juguetón. Sabes encontrar alegría incluso en los días más fríos y recuerdas a los demás que nunca hay que dejar de jugar.',
            frase: '«La diversión y la alegría son capaces de romper cualquier hielo.»'
        },
        norte: {
            nombre: 'Norte',
            centro: 'Tu Centro: La Maravilla',
            img: 'imagenes/santa-claus.jpg',
            desc: 'Tienes un corazón generoso, alma de líder y una curiosidad inagotable. Ves magia en cada detalle y contagias entusiasmo a quienes te rodean.',
            frase: '«Mirar el mundo con ojos de asombro es el mayor poder de todos.»'
        },
        tooth: {
            nombre: 'Hada de los Dientes',
            centro: 'Tu Centro: Los Recuerdos',
            img: 'imagenes/hada-dientes.jpg',
            desc: 'Eres atento, apasionado y protector con las personas que quieres. Valoras las historias compartidas y sabes que los pequeños momentos construyen quienes somos.',
            frase: '«Cada recuerdo guardado es una chispa de luz en el corazón.»'
        },
        bunny: {
            nombre: 'Conejo de Pascua',
            centro: 'Tu Centro: La Esperanza',
            img: 'imagenes/conejo-pascua.jpg',
            desc: 'Eres leal, ágil y resiliente. Aunque a veces parezcas reservado, siempre estás ahí cuando más se te necesita para traer renovación y confianza.',
            frase: '«Después de cada invierno siempre vuelve a florecer la primavera.»'
        },
        sandman: {
            nombre: 'Sandman',
            centro: 'Tu Centro: Los Sueños',
            img: 'imagenes/sandman.jpg',
            desc: 'Eres sabio, pacífico y profundamente creativo. No necesitas muchas palabras para transmitir calma, imaginación y buenos deseos a los demás.',
            frase: '«Los sueños dorados iluminan incluso la noche más oscura.»'
        }
    };

    let pasoActual = 0;
    let puntosQuiz = { jack: 0, norte: 0, tooth: 0, bunny: 0, sandman: 0 };

    const quizPasoTexto = document.getElementById('quiz-paso-texto');
    const quizBarra = document.getElementById('quiz-barra');
    const quizPreguntaEl = document.getElementById('quiz-pregunta');
    const quizOpcionesEl = document.getElementById('quiz-opciones');
    const quizPreguntasArea = document.getElementById('quiz-preguntas-area');
    const quizResultadoEl = document.getElementById('quiz-resultado');
    const btnReiniciarQuiz = document.getElementById('btn-reiniciar-quiz');

    function renderizarPregunta() {
        if (!quizPreguntaEl || !quizOpcionesEl) return;
        const actual = preguntasQuiz[pasoActual];
        quizPasoTexto.textContent = `Pregunta ${pasoActual + 1} de ${preguntasQuiz.length}`;
        quizBarra.style.width = `${((pasoActual + 1) / preguntasQuiz.length) * 100}%`;
        quizPreguntaEl.textContent = actual.pregunta;
        quizOpcionesEl.innerHTML = '';

        const letras = ['A', 'B', 'C', 'D'];
        actual.opciones.forEach((op, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quiz-opcion';
            btn.innerHTML = `<span class="quiz-letra">${letras[idx]}</span><span>${op.texto}</span>`;
            btn.addEventListener('click', () => {
                puntosQuiz[op.guardian] = (puntosQuiz[op.guardian] || 0) + 1;
                pasoActual++;
                if (pasoActual < preguntasQuiz.length) {
                    renderizarPregunta();
                } else {
                    mostrarResultadoQuiz();
                }
            });
            quizOpcionesEl.appendChild(btn);
        });
    }

    function mostrarResultadoQuiz() {
        const ganador = Object.entries(puntosQuiz).sort((a, b) => b[1] - a[1])[0][0];
        const info = resultadosQuiz[ganador];
        quizPreguntasArea.classList.add('oculto');
        quizResultadoEl.classList.remove('oculto');
        quizPasoTexto.textContent = '¡Resultado listo!';

        document.getElementById('resultado-img').src = info.img;
        document.getElementById('resultado-img').alt = info.nombre;
        document.getElementById('resultado-centro').textContent = info.centro;
        document.getElementById('resultado-nombre').textContent = info.nombre;
        document.getElementById('resultado-descripcion').textContent = info.desc;
        document.getElementById('resultado-frase').textContent = info.frase;
    }

    if (btnReiniciarQuiz) {
        btnReiniciarQuiz.addEventListener('click', () => {
            pasoActual = 0;
            puntosQuiz = { jack: 0, norte: 0, tooth: 0, bunny: 0, sandman: 0 };
            quizResultadoEl.classList.add('oculto');
            quizPreguntasArea.classList.remove('oculto');
            renderizarPregunta();
        });
    }

    renderizarPregunta();
});
