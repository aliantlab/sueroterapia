// ==========================================================================
// Interactive Controller - Sueroterapia Patient Assessment & Consent Portal
// ==========================================================================

// --- State Management ---
const state = {
    currentStep: 1,
    isFemale: false,
    totalSteps: 9, // Starts at 9, changes to 10 if Female
    signatures: {
        'paciente-consentimiento': null,
        'paciente-resguardo': null
    },
    detoxScores: {},
    anthropometrics: {
        abdomen_alto: { pre: null, pos: null },
        abdomen_medio: { pre: null, pos: null },
        abdomen_bajo: { pre: null, pos: null },
        brazo_der: { pre: null, pos: null },
        brazo_izq: { pre: null, pos: null }
    }
};

// --- Detox Questions Dataset ---
const detoxQuestions = {
    emociones: [
        { id: 'emo_irritabilidad', text: 'Irritabilidad', desc: 'Respuestas alteradas o mal humor repentino.' },
        { id: 'emo_nerviosismo', text: 'Nerviosismo', desc: 'Sensación de tensión interna o impaciencia.' },
        { id: 'emo_inestabilidad', text: 'Inestabilidad del estado de ánimo', desc: 'Cambios rápidos de humor sin motivo aparente.' },
        { id: 'emo_llanto', text: 'Llanto frecuente', desc: 'Facilidad para llorar ante situaciones menores.' },
        { id: 'emo_agresividad', text: 'Comportamiento agresivo', desc: 'Ejem: Conducta agresiva o intolerancia al volante.' },
        { id: 'emo_ansiedad', text: 'Ansiedad', desc: 'Preocupación excesiva, opresión en el pecho.' },
        { id: 'emo_miedo', text: 'Miedo', desc: 'Inseguridad constante o temores infundados.' },
        { id: 'emo_confusion', text: 'Confusión', desc: 'Dificultad para ordenar pensamientos.' },
        { id: 'emo_depresion', text: 'Depresión', desc: 'Estado de ánimo melancólico o falta de motivación.' },
        { id: 'emo_suicida', text: 'Pensamiento Suicida', desc: 'Ideas recurrentes de daño autoinfligido.' }
    ],
    piel: [
        { id: 'piel_sudoracion', text: 'Aumento de la sudoración, cerumen o piel grasa', desc: 'Hiperactividad glandular sebácea/sudorípara.' },
        { id: 'piel_exantemas', text: 'Exantemas cutáneos (Manchas rojas)', desc: 'Erupciones transitorias sin causa de infección.' },
        { id: 'piel_manchas', text: 'Manchas marrones en manos y cara', desc: 'Pigmentaciones hepáticas o por sol.' },
        { id: 'piel_forunculos', text: 'Forúnculos', desc: 'Infecciones localizadas recurrentes en piel.' },
        { id: 'piel_papilomas', text: 'Papilomas cutáneos', desc: 'Verrugas pequeñas que cuelgan del cuello o axilas.' },
        { id: 'piel_acne', text: 'Acré / Granos', desc: 'Aparición de comedones o pústulas.' },
        { id: 'piel_eccema', text: 'Eccema', desc: 'Manchas rojas con calor, descamación y prurito.' },
        { id: 'piel_calor', text: 'Golpes de calor', desc: 'Bochornos repentinos o sudor nocturno.' },
        { id: 'piel_verrugas', text: 'Verrugas', desc: 'Lesiones queratósicas hipertróficas.' }
    ],
    ong: [
        { id: 'ong_salivacion', text: 'Aumento de salivación', desc: 'Sialorrea u exceso de saliva en boca.' },
        { id: 'ong_aftas', text: 'Aftas o placas', desc: 'Llagas dolorosas en encías, lengua o mejillas.' },
        { id: 'ong_resfriado', text: 'Resfriado común', desc: 'Episodios frecuentes de gripe o congestión.' },
        { id: 'ong_sinusitis', text: 'Sinusitis', desc: 'Dolor facial, obstrucción nasal y moco espeso.' },
        { id: 'ong_garganta', text: 'Dolores de garganta', desc: 'Faringitis o molestias recurrentes al deglutir.' }
    ],
    mente: [
        { id: 'mente_hiperactividad', text: 'Hiperactividad', desc: 'Imposibilidad de quedarse quieto o descansar.' },
        { id: 'mente_tartamudeo', text: 'Tartamudeo / problemas para encontrar palabras', desc: 'Lapsos al hablar o articular frases.' },
        { id: 'mente_concentracion', text: 'Dificultad para concentrarse', desc: 'Distracción constante en tareas sencillas.' },
        { id: 'mente_somnolencia', text: 'Trastornos del sueño (somnolencia)', desc: 'Sentir sueño excesivo durante el día.' },
        { id: 'mente_decisiones', text: 'Dificultad para tomar decisiones', desc: 'Dudas excesivas en la cotidianidad.' },
        { id: 'mente_dolor_cabeza', text: 'Dolor de cabeza', desc: 'Cefaleas, jaquecas o pesadez craneal.' },
        { id: 'mente_memoria', text: 'Mala memoria', desc: 'Olvidos frecuentes de compromisos o detalles.' },
        { id: 'mente_coordinacion', text: 'Mala coordinación', desc: 'Torpeza motriz fina o tropezones.' },
        { id: 'mente_compulsivo', text: 'Comportamiento compulsivo', desc: 'Necesidad de repetir acciones u orden rígido.' },
        { id: 'mente_insomnio', text: 'Trastorno del sueño intenso (insomnio)', desc: 'Dificultad grave para conciliar el sueño nocturno.' },
        { id: 'mente_convulsiones', text: 'Convulsiones / epilepsia', desc: 'Antecedentes o crisis de descargas neuronales.' }
    ],
    digestivo: [
        { id: 'dig_heces', text: 'Heces blandas', desc: 'Consistencia pastosa frecuente sin diarrea franca.' },
        { id: 'dig_diarrea', text: 'Diarrea', desc: 'Deposiciones líquidas frecuentes.' },
        { id: 'dig_acidez', text: 'Acidez de estómago', desc: 'Reflujo o quemazón retroesternal.' },
        { id: 'dig_estrenimiento', text: 'Estreñimiento', desc: 'Dificultad o baja frecuencia de evacuación.' },
        { id: 'dig_gases', text: 'Meteorismo (gases)', desc: 'Hinchazón abdominal y flatulencias constantes.' },
        { id: 'dig_dolor', text: 'Dolor abdominal', desc: 'Cólicos, espasmos o pesadez estomacal.' },
        { id: 'dig_intolerancia', text: 'Intolerancia a ciertos alimentos', desc: 'Molestias digestivas al comer lácteos, gluten, etc.' },
        { id: 'dig_nauseas', text: 'Náuseas o vómitos', desc: 'Indigestión recurrente o ascos.' },
        { id: 'dig_sangre', text: 'Diarrea con sangre o mucosidad', desc: 'Deposición con moco o hilos de sangre.' }
    ],
    rinon: [
        { id: 'rin_edemas', text: 'Edemas en miembros inferiores', desc: 'Retención de líquidos, tobillos o piernas hinchados.' },
        { id: 'rin_nicturia', text: 'Necesidad de levantarse en la noche para orinar', desc: 'Interrupción del sueño por micción frecuente.' },
        { id: 'rin_infecciones', text: 'Infecciones urinarias / cistitis', desc: 'Ardor al orinar o infecciones recurrentes.' },
        { id: 'rin_calculos', text: 'Cálculos renales', desc: 'Antecedente de arenilla o piedras en los riñones.' },
        { id: 'rin_sangre', text: 'Sangre en la orina', desc: 'Coloración rojiza o hematuria clínica.' }
    ]
};

// --- DOM References ---
const elements = {
    form: document.getElementById('sueroterapia-form'),
    progressLine: document.getElementById('progress-line'),
    stepsIndicators: document.getElementById('steps-indicators'),
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    navDots: document.getElementById('nav-dots'),
    currentStepLabel: document.getElementById('current-step-label'),
    currentStepPercentage: document.getElementById('current-step-percentage'),
    
    // Physical Exam
    inputTalla: document.getElementById('f-talla'),
    inputPeso: document.getElementById('f-peso'),
    inputImc: document.getElementById('f-imc'),
    imcCard: document.getElementById('imc-card'),
    imcValueDisplay: document.getElementById('imc-value-display'),
    imcStatusText: document.getElementById('imc-status-text'),
    imcDescText: document.getElementById('imc-desc-text'),
    imcPointer: document.getElementById('imc-pointer'),
    
    // Anthropometrics
    anthroInputs: [
        'a-pre-abd-alto', 'a-pre-abd-medio', 'a-pre-abd-bajo', 'a-pre-brazo-der', 'a-pre-brazo-izq',
        'a-pos-abd-alto', 'a-pos-abd-medio', 'a-pos-abd-bajo', 'a-pos-brazo-der', 'a-pos-brazo-izq'
    ],
    
    // Detox live
    detoxTotalVal: document.getElementById('detox-total-val'),
    detoxStatusIndicator: document.getElementById('detox-status-indicator'),
    
    // Legal Texts container
    docConsentimiento: document.getElementById('doc-consentimiento-text'),
    docResguardo: document.getElementById('doc-resguardo-text'),
    
    // Canvas signature modal
    sigModal: document.getElementById('sig-modal'),
    sigCanvas: document.getElementById('signature-canvas'),
    btnClearCanvas: document.getElementById('btn-clear-canvas'),
    btnSaveCanvas: document.getElementById('btn-save-canvas'),
    
    // Timeline Scheduler
    timelineContainer: document.getElementById('timeline-sessions-container'),
    btnRecalculateSchedule: document.getElementById('btn-recalculate-schedule'),
    
    // Toast
    toast: document.getElementById('toast')
};

// --- Legal Templates Source (With placeholders for auto-diligence) ---
const legalTexts = {
    consentimiento: `<h3>CONSENTIMIENTO INFORMADO PARA TRATAMIENTO DE SUEROTERAPIA</h3>
    <p>Yo, <strong class="highlight-var" data-var="nombre">[Nombre]</strong>, identificado con Cédula de Ciudadanía N° <strong class="highlight-var" data-var="cedula">[Cédula]</strong>, en pleno uso de mis facultades mentales, manifiesto de manera voluntaria que he sido ampliamente informado/a sobre el protocolo de administración intravenosa de micronutrientes.</p>
    <p>Los protocolos habituales de sueroterapia incluyen un cocktail de varios componentes relacionados entre sí, y disueltos en un suero salino o un agua para inyectables. Según la osmolaridad de los productos utilizados, el volumen a inyectar puede ser mayor o menor, pero por regla general, se perfunde un total de 250 a 500 ml de suero. Esta percusión se realiza de forma lenta, en un tiempo aproximado de 1 a 2 horas y precisa de un control médico exhaustivo, ya que no está exento de riesgo como todos los tratamientos médicos. Se administran generalmente 1 o 2 veces por semana. El número de veces dependerá de la patología o enfermedad a tratar, pero una media de 4 a 6 sesiones suelen ser suficientes como una excelente terapia de apoyo al tratamiento general.</p>
    <p>Considerando que he sido suficientemente informado/a y aclaradas mis posibles dudas sobre el procedimiento y posibles resultados:</p>
    <p>1. He comprendido las explicaciones que se me han facilitado en un lenguaje claro y sencillo y el profesional que me ha atendido me ha permitido realizar todas las observaciones y me ha aclarado todas las dudas que le he planteado.</p>
    <p>2. Por ello manifiesto mi conformidad con la información recibida y comprendo el alcance y los riesgos del procedimiento.</p>
    <p>3. También se me ha informado debidamente de otros procedimientos alternativos.</p>
    <p>4. Como el profesional que realiza el procedimiento debe estar al tanto de cualquier enfermedad que tenga, he comunicado todas las enfermedades médicas conocidas, y es mi responsabilidad mantenerlo informado sobre el estado de mi salud física.</p>
    <p>5. Accedo y autorizo a seguir un control fotográfico pre y pos tratamiento u otros materiales audiovisuales y gráficos, con la sola finalidad de control evolutivo de mi tratamiento y valoración científica.</p>
    <p>6. Considero que he sido suficientemente informado/a y aclaradas mis posibles dudas sobre el procedimiento y posibles resultados.</p>
    <p>Según los protocolos médicos utilizados, con esta técnica se puede: mejorar la potencia del sistema inmune, aumentar los niveles de energía y combatir la fatiga, mejorar los síntomas de la depresión y ansiedad, despejar la mente y mejorar la función cognitiva, reducir los síntomas de las migrañas, mejorar las alergias, acelerar la cicatrización de heridas y mantener la fuerza de los músculos y tejidos.</p>
    <p>La terapia de administración intravenosa de vitaminas, minerales y otros nutrientes, es una forma de suministrar estos compuestos de forma efectiva y segura, evitando las reducciones de disponibilidad de los activos ligados a destrucción por parte del estómago y la absorción por parte del intestino.</p>
    <p>Las vitaminas y minerales están disponibles al 100% por parte del organismo, por lo que su efecto es máximo. Pero, no solo se trata de vitaminas y minerales, sino que se administran todo tipo de nutrientes como aminoácidos y antioxidantes que están directamente relacionados con nuestro bienestar.</p>
    <p>Firma Profesional: <strong>PAOLA ANDREA RODRIGUEZ CARDENAS</strong>, Jefe en Enfermería</p>
    <p>Fecha de Firma: <strong class="highlight-var" data-var="fecha">[Fecha]</strong> | Hora: <strong class="highlight-var" data-var="hora">[Hora]</strong></p>`,

    resguardo: `<h3>RESGUARDO Y AUTORIZACIÓN PARA EL TRATAMIENTO DE DATOS PERSONALES</h3>
    <p>Lugar de Expedición: <strong class="highlight-var" data-var="lugar">[Lugar]</strong> | Fecha: <strong class="highlight-var" data-var="fecha">[Fecha]</strong></p>
    <p>Dando cumplimiento a lo dispuesto en la Ley 1581 de 2012, "Por el cual se dictan disposiciones generales para la protección de datos personales" y de conformidad con lo señalado en el Decreto 1377 de 2013, con la firma de este documento manifiesto que he sido informado por <strong>PAOLA ANDREA RODRIGUEZ CARDENAS</strong>, la cual actuará como responsable del Tratamiento de datos personales de los cuales soy titular y que, conjunta o separadamente podrá recolectar, usar y tratar mis datos personales conforme la Política de Tratamiento de Datos Personales con domicilio en: <strong class="highlight-var" data-var="lugar">[Lugar]</strong>.</p>
    <p>Que me ha sido informada la(s) finalidad(es) de la recolección de los Datos Personales, la cual consiste en: <strong>Registro de historia clínica detallada, dosificación y seguimiento evolutivo de tratamientos de sueroterapia endovenosa y fines estrictamente asistenciales.</strong></p>
    <p>Es de carácter facultativo o voluntario responder preguntas que versen sobre datos sensibles o sobre datos privados.</p>
    <p>Mis derechos como titular de los datos son los previstos en la Constitución y la ley, especialmente el derecho a conocer, utilizar, rectificar y suprimir mi información personal, así como el derecho a revocar el consentimiento otorgado para el tratamiento de datos personales.</p>
    <p>Los derechos pueden ser ejercidos a través de los canales dispuestos por esta ley, observando la Política de Tratamiento de Datos Personales.</p>
    <p>La (El) responsable de mis Datos Personales garantizará la confidencialidad, libertad, seguridad, veracidad, transparencia, acceso y circulación restringida de mis datos y se reservará el derecho de modificar su Política de Tratamiento de Datos Personales en cualquier momento.</p>
    <p>Teniendo en cuenta lo anterior, autorizo de manera voluntaria, previa, explícita, informada e inequívoca a la (el) profesional para tratar mis datos personales y tomar mi huella y fotografía de acuerdo con su Política de Tratamiento de Datos Personales para los fines relacionados con su objeto y en especial para fines legales, contractuales, misionales, descritos en la Política de Tratamiento de Datos Personales.</p>
    <p>La información obtenida para el Tratamiento de mis datos personales la he suministrado de forma voluntaria y es verídica.</p>
    <p>Nombre Titular: <strong class="highlight-var" data-var="nombre">[Nombre]</strong><br>Cédula de Ciudadanía N°: <strong class="highlight-var" data-var="cedula">[Cédula]</strong></p>`
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Generate Detox HTML elements dynamically
    renderDetoxQuestions();
    
    // Setup general event listeners
    setupListeners();
    
    // Initialize Progress display
    updateProgressDisplay();
    
    // Set current date in calendar elements
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('p-fnacimiento').max = today;
    
    // Try to load from localStorage
    loadStateFromLocalStorage();
    
    // Load saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        document.getElementById('theme-icon-light').classList.add('hidden');
        document.getElementById('theme-icon-dark').classList.remove('hidden');
    }
    
    // Update Lucide icons initially
    lucide.createIcons();
});

// --- Setup Event Listeners ---
function setupListeners() {
    // Basic patient inputs triggers
    document.getElementById('p-sexo').addEventListener('change', handleGenderChange);
    document.getElementById('p-nombre').addEventListener('input', syncPatientDataToLegal);
    document.getElementById('p-cedula').addEventListener('input', syncPatientDataToLegal);
    document.getElementById('p-lugar').addEventListener('input', syncPatientDataToLegal);
    document.getElementById('p-fnacimiento').addEventListener('change', calculateAge);

    // LifeStyle details sliding toggles
    document.querySelectorAll('.lifestyle-toggle').forEach(chk => {
        chk.addEventListener('change', (e) => {
            const row = e.target.closest('.lifestyle-row');
            if (e.target.checked) {
                row.classList.add('open');
            } else {
                row.classList.remove('open');
                const text = row.querySelector('textarea');
                if (text) text.value = ''; // Reset details if untoggled
            }
            saveStateToLocalStorage();
        });
    });

    // Physical Exam calculators
    elements.inputTalla.addEventListener('input', calculateImc);
    elements.inputPeso.addEventListener('input', calculateImc);

    // Anthropometrics comparisons
    elements.anthroInputs.forEach(id => {
        const inp = document.getElementById(id);
        if (inp) {
            inp.addEventListener('input', handleAnthroComparison);
        }
    });

    // Detox Tabs navigation
    document.querySelectorAll('.detox-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.detox-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.detox-category-panel').forEach(p => p.classList.remove('active'));
            
            e.target.classList.add('active');
            const cat = e.target.getAttribute('data-detox-cat');
            document.getElementById(`cat-${cat}`).classList.add('active');
        });
    });

    // Navigation buttons
    elements.btnPrev.addEventListener('click', navigatePrev);
    elements.btnNext.addEventListener('click', navigateNext);

    // Timeline Recalculator
    elements.btnRecalculateSchedule.addEventListener('click', () => {
        buildTimeline(true);
        showToast('Fechas de cronograma reiniciadas', 'calendar');
    });

    // Universal change saver
    elements.form.addEventListener('change', saveStateToLocalStorage);
}

// --- Dynamic Gender & Step Toggling ---
function handleGenderChange(e) {
    const val = e.target.value;
    const femaleSection = document.getElementById('section-salud-femenina');
    
    if (val === 'Femenino') {
        state.isFemale = true;
        state.totalSteps = 10;
        femaleSection.style.display = null; // restore from style
    } else {
        state.isFemale = false;
        state.totalSteps = 9;
        femaleSection.style.display = 'none';
        
        // Reset female inputs if switched off
        document.querySelectorAll('#section-salud-femenina input[type="radio"]').forEach(rad => {
            if (rad.value === 'No') rad.checked = true;
        });
        document.getElementById('sf-fupm').value = '';
    }
    
    updateProgressDisplay();
    saveStateToLocalStorage();
}

// --- Navigation Controller ---
function updateProgressDisplay() {
    // Steps renderer
    elements.stepsIndicators.innerHTML = '';
    elements.navDots.innerHTML = '';
    
    let logicalStepNum = 1;
    
    for (let i = 1; i <= 10; i++) {
        // Skip step 7 (Salud Femenina) if not female
        if (i === 7 && !state.isFemale) continue;
        
        const currentNum = logicalStepNum;
        
        // Create bubble indicator
        const bubble = document.createElement('div');
        bubble.className = 'step-bubble';
        bubble.textContent = currentNum;
        
        // Highlight states
        const activeSectionStep = state.currentStep;
        if (i === activeSectionStep) {
            bubble.classList.add('active');
        } else if (i < activeSectionStep) {
            bubble.classList.add('completed');
        }
        
        // Click navigation to visited/completed steps (Or all for ease of design review)
        bubble.addEventListener('click', () => {
            if (validateStepTransition(state.currentStep, i)) {
                goToStep(i);
            }
        });
        elements.stepsIndicators.appendChild(bubble);
        
        // Create footer nav dots
        const dot = document.createElement('div');
        dot.className = 'nav-dot';
        if (i === activeSectionStep) dot.classList.add('active');
        else if (i < activeSectionStep) dot.classList.add('completed');
        elements.navDots.appendChild(dot);
        
        logicalStepNum++;
    }
    
    // Labels
    const logicalCurrent = getLogicalStepNumber(state.currentStep);
    elements.currentStepLabel.textContent = `Sección ${logicalCurrent} de ${state.totalSteps}`;
    
    const percentage = Math.round(((logicalCurrent - 1) / (state.totalSteps - 1)) * 100) || 0;
    elements.currentStepPercentage.textContent = `${percentage}% Completado`;
    elements.progressLine.style.width = `${percentage}%`;

    // Disable prev on first
    elements.btnPrev.disabled = (logicalCurrent === 1);
    
    // Rename next button on last step
    if (logicalCurrent === state.totalSteps) {
        elements.btnNext.innerHTML = 'Guardar y Finalizar <i data-lucide="check-circle"></i>';
        elements.btnNext.classList.add('btn-primary');
        if (!state.signatures['paciente-consentimiento'] || !state.signatures['paciente-resguardo']) {
            elements.btnNext.disabled = true;
            elements.btnNext.title = 'Requiere ambas firmas para finalizar';
        } else {
            elements.btnNext.disabled = false;
            elements.btnNext.title = '';
        }
    } else {
        elements.btnNext.innerHTML = 'Siguiente <i data-lucide="chevron-right"></i>';
        elements.btnNext.disabled = false;
        elements.btnNext.title = '';
    }
    lucide.createIcons();
}

function getLogicalStepNumber(sectionStep) {
    if (!state.isFemale && sectionStep > 7) {
        return sectionStep - 1;
    }
    return sectionStep;
}

function getSectionStepFromLogical(logicalNum) {
    if (!state.isFemale && logicalNum >= 7) {
        return logicalNum + 1;
    }
    return logicalNum;
}

function goToStep(step) {
    // Hide active section
    document.querySelectorAll('.form-section').forEach(sec => sec.classList.remove('active'));
    
    // Display targeted section
    const targetSection = document.querySelector(`.form-section[data-step="${step}"]`);
    if (targetSection) {
        targetSection.classList.add('active');
        state.currentStep = step;
        updateProgressDisplay();
        
        // Scroll form top smoothly
        elements.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // If final step, update reports and schedule
        if (step === 10) {
            updateFinalReportSummary();
        }
    }
}

function navigatePrev() {
    let prev = state.currentStep - 1;
    if (prev === 7 && !state.isFemale) {
        prev = 6;
    }
    if (prev >= 1) {
        goToStep(prev);
    }
}

function navigateNext() {
    const current = state.currentStep;
    
    // Validate current step before proceeding
    if (!validateStepTransition(current, current + 1)) {
        return;
    }
    
    // Check if form is finished
    const logicalCurrent = getLogicalStepNumber(current);
    if (logicalCurrent === state.totalSteps) {
        saveStateToLocalStorage();
        showToast('¡Datos guardados con éxito!', 'check-circle');
        return;
    }
    
    let next = current + 1;
    if (next === 7 && !state.isFemale) {
        next = 8;
    }
    
    if (next <= 10) {
        goToStep(next);
    }
}

// --- Validation Matrix ---
function validateStepTransition(fromStep, toStep) {
    // Allow backwards movement without validation
    if (toStep < fromStep) return true;
    
    // Section 1 Validation
    if (fromStep === 1) {
        const nombre = document.getElementById('p-nombre').value.trim();
        const cedula = document.getElementById('p-cedula').value.trim();
        const celular = document.getElementById('p-celular').value.trim();
        const fnac = document.getElementById('p-fnacimiento').value;
        const sexo = document.getElementById('p-sexo').value;
        
        if (!nombre || !cedula || !celular || !fnac || !sexo) {
            showToast('Por favor diligencie todos los campos obligatorios (*) de Datos Personales.', 'alert-triangle');
            highlightMissingFields(['p-nombre', 'p-cedula', 'p-celular', 'p-fnacimiento', 'p-sexo']);
            return false;
        }
    }

    // Section 9 Signature Validation / Final Validation
    if (fromStep === 9 || toStep === 10) {
        if (!state.signatures['paciente-consentimiento'] || !state.signatures['paciente-resguardo']) {
            showToast('Debe registrar ambas firmas del paciente para poder continuar al resumen.', 'alert-triangle');
            return false;
        }
    }
    
    return true;
}

function highlightMissingFields(ids) {
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.value) {
            el.parentElement.style.borderColor = 'var(--color-rose)';
            el.parentElement.style.boxShadow = '0 0 8px rgba(244, 63, 94, 0.2)';
            
            // Restore on input focus
            el.addEventListener('focus', function restore() {
                el.parentElement.style.borderColor = null;
                el.parentElement.style.boxShadow = null;
                el.removeEventListener('focus', restore);
            });
        }
    });
}

// --- Dynamic Age Calculator ---
function calculateAge() {
    const birthVal = document.getElementById('p-fnacimiento').value;
    if (!birthVal) return;
    
    const birthDate = new Date(birthVal);
    const today = new Date();
    
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    document.getElementById('p-edad').value = age >= 0 ? age : 0;
    saveStateToLocalStorage();
}

// --- Realtime BMI Calculator ---
function calculateImc() {
    let talla = parseFloat(elements.inputTalla.value);
    const peso = parseFloat(elements.inputPeso.value);
    
    // Auto-detect if user entered cm (>3) and convert to meters
    if (!isNaN(talla) && talla > 3) {
        talla = talla / 100;
    }
    
    if (!talla || !peso || talla <= 0 || peso <= 0) {
        elements.inputImc.value = '';
        elements.imcValueDisplay.textContent = '--';
        elements.imcStatusText.textContent = 'Sin datos';
        elements.imcDescText.textContent = 'Ingrese Peso y Talla para ver el diagnóstico corporal en tiempo real.';
        elements.imcPointer.style.left = '0%';
        elements.imcCard.style.borderColor = 'rgba(255, 255, 255, 0.07)';
        return;
    }
    
    const imc = peso / (talla * talla);
    elements.inputImc.value = imc.toFixed(1);
    elements.imcValueDisplay.textContent = imc.toFixed(1);
    
    // Status text & Colors
    let status = '';
    let desc = '';
    let percent = 0;
    let color = '';
    
    if (imc < 18.5) {
        status = 'Bajo peso';
        desc = 'El paciente se encuentra por debajo del peso saludable recomendable. Se sugiere enriquecer la terapia con aminoácidos.';
        percent = (imc / 18.5) * 18.5; // Scale to fit first section
        color = 'var(--color-accent-blue)';
    } else if (imc >= 18.5 && imc < 25) {
        status = 'Peso Normal';
        desc = 'Felicidades, el índice de masa corporal se encuentra en el rango óptimo y saludable.';
        percent = 18.5 + ((imc - 18.5) / 6.5) * 25;
        color = 'var(--color-emerald)';
    } else if (imc >= 25 && imc < 30) {
        status = 'Sobrepeso';
        desc = 'El paciente presenta sobrepeso leve. Se recomienda sueroterapia con componentes metabólicos (L-Carnitina, Detox).';
        percent = 43.5 + ((imc - 25) / 5) * 20;
        color = 'var(--color-amber)';
    } else {
        status = 'Obesidad';
        desc = 'Rango de obesidad clínica. Se aconseja incorporar sueros reductores, detoxificantes intensos y pautas nutricionales.';
        percent = 63.5 + (Math.min(imc - 30, 10) / 10) * 36.5;
        color = 'var(--color-rose)';
    }
    
    elements.imcStatusText.textContent = status;
    elements.imcStatusText.style.color = color;
    elements.imcDescText.textContent = desc;
    elements.imcPointer.style.left = `${Math.min(Math.max(percent, 2), 98)}%`;
    elements.imcCard.style.borderColor = color;
    
    saveStateToLocalStorage();
}

// --- Anthropometric Comparisons ---
function handleAnthroComparison() {
    const comparisonAnthro = {
        alto: { pre: parseFloat(document.getElementById('a-pre-abd-alto').value), pos: parseFloat(document.getElementById('a-pos-abd-alto').value) },
        medio: { pre: parseFloat(document.getElementById('a-pre-abd-medio').value), pos: parseFloat(document.getElementById('a-pos-abd-medio').value) },
        bajo: { pre: parseFloat(document.getElementById('a-pre-abd-bajo').value), pos: parseFloat(document.getElementById('a-pos-abd-bajo').value) },
        brazoDer: { pre: parseFloat(document.getElementById('a-pre-brazo-der').value), pos: parseFloat(document.getElementById('a-pos-brazo-der').value) },
        brazoIzq: { pre: parseFloat(document.getElementById('a-pre-brazo-izq').value), pos: parseFloat(document.getElementById('a-pos-brazo-izq').value) }
    };
    
    updateAnthroDiffLabel('diff-abd-alto', comparisonAnthro.alto.pre, comparisonAnthro.alto.pos, 'Abdomen Alto');
    updateAnthroDiffLabel('diff-abd-medio', comparisonAnthro.medio.pre, comparisonAnthro.medio.pos, 'Abdomen Medio');
    updateAnthroDiffLabel('diff-abd-bajo', comparisonAnthro.bajo.pre, comparisonAnthro.bajo.pos, 'Abdomen Bajo');
    
    // Arms combined label
    const preD = comparisonAnthro.brazoDer.pre;
    const posD = comparisonAnthro.brazoDer.pos;
    const preI = comparisonAnthro.brazoIzq.pre;
    const posI = comparisonAnthro.brazoIzq.pos;
    
    let diffDText = '--';
    let diffIText = '--';
    
    if (!isNaN(preD) && !isNaN(posD)) {
        const diffD = preD - posD;
        diffDText = `${diffD > 0 ? '-' : diffD === 0 ? '' : '+'}${Math.abs(diffD).toFixed(1)}cm`;
    }
    if (!isNaN(preI) && !isNaN(posI)) {
        const diffI = preI - posI;
        diffIText = `${diffI > 0 ? '-' : diffI === 0 ? '' : '+'}${Math.abs(diffI).toFixed(1)}cm`;
    }
    
    const pillBrazos = document.getElementById('diff-brazos');
    pillBrazos.textContent = `Brazos: D: ${diffDText} | I: ${diffIText}`;
    
    if (diffDText.includes('-') || diffIText.includes('-')) {
        pillBrazos.className = 'compare-pill reduced';
    } else if (diffDText.includes('+') || diffIText.includes('+')) {
        pillBrazos.className = 'compare-pill increased';
    } else {
        pillBrazos.className = 'compare-pill';
    }
}

function updateAnthroDiffLabel(elementId, pre, pos, label) {
    const el = document.getElementById(elementId);
    if (!el) return;
    
    if (isNaN(pre) || !pos) {
        el.textContent = `${label}: --`;
        el.className = 'compare-pill';
        return;
    }
    
    const diff = pre - pos;
    const sign = diff > 0 ? '-' : diff === 0 ? '' : '+';
    el.textContent = `${label}: ${sign}${Math.abs(diff).toFixed(1)} cm`;
    
    if (diff > 0) {
        el.className = 'compare-pill reduced';
    } else if (diff < 0) {
        el.className = 'compare-pill increased';
    } else {
        el.className = 'compare-pill';
    }
}

// --- Detox Layout Renderer & Math ---
function renderDetoxQuestions() {
    Object.keys(detoxQuestions).forEach(cat => {
        const container = document.querySelector(`#cat-${cat} .questions-list`);
        if (!container) return;
        
        container.innerHTML = '';
        detoxQuestions[cat].forEach(q => {
            const row = document.createElement('div');
            row.className = 'detox-question-row';
            row.innerHTML = `
                <div class="question-text-wrapper">
                    <h4>${q.text}</h4>
                    <p>${q.desc}</p>
                </div>
                <div class="score-selector-0-4">
                    <button type="button" class="score-btn active" data-q-id="${q.id}" data-score="0">0</button>
                    <button type="button" class="score-btn" data-q-id="${q.id}" data-score="1">1</button>
                    <button type="button" class="score-btn" data-q-id="${q.id}" data-score="2">2</button>
                    <button type="button" class="score-btn" data-q-id="${q.id}" data-score="3">3</button>
                    <button type="button" class="score-btn" data-q-id="${q.id}" data-score="4">4</button>
                </div>
            `;
            
            // Set initial state value
            state.detoxScores[q.id] = 0;
            
            // Hook buttons clicks
            row.querySelectorAll('.score-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const buttons = e.target.parentElement.querySelectorAll('.score-btn');
                    buttons.forEach(b => b.classList.remove('active'));
                    
                    e.target.classList.add('active');
                    const score = parseInt(e.target.getAttribute('data-score'));
                    const qId = e.target.getAttribute('data-q-id');
                    
                    state.detoxScores[qId] = score;
                    calculateDetoxTotal();
                    saveStateToLocalStorage();
                });
            });
            
            container.appendChild(row);
        });
    });
}

function calculateDetoxTotal() {
    let total = 0;
    
    // Category sums
    Object.keys(detoxQuestions).forEach(cat => {
        let catSum = 0;
        detoxQuestions[cat].forEach(q => {
            catSum += state.detoxScores[q.id] || 0;
        });
        
        // Update category UI badge
        const badge = document.getElementById(`badge-score-${cat}`);
        if (badge) badge.textContent = `${catSum} pts`;
        
        total += catSum;
    });
    
    elements.detoxTotalVal.textContent = total;
    
    // Toxicity badge updates
    let level = 'Bajo';
    let levelClass = 'low';
    
    if (total <= 50) {
        level = 'Bajo';
        levelClass = 'low';
    } else if (total > 50 && total <= 100) {
        level = 'Moderado';
        levelClass = 'med';
    } else {
        level = 'Alto';
        levelClass = 'high';
    }
    
    elements.detoxStatusIndicator.textContent = level;
    elements.detoxStatusIndicator.className = `toxicity-level-indicator ${levelClass}`;
    
    // Update toxicity needle and ampolla recommendation for Section 8
    updateToxicityNeedle(total);
}

// --- Live Legal Autodiligence ---
function syncPatientDataToLegal() {
    const nombre = document.getElementById('p-nombre').value.trim() || '[Nombre Paciente]';
    const cedula = document.getElementById('p-cedula').value.trim() || '[Cédula]';
    const lugar = document.getElementById('p-lugar').value.trim() || '[Ciudad/Lugar]';
    
    const now = new Date();
    const fechaStr = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const horaStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });

    // Render Consentimiento informados
    let textC = legalTexts.consentimiento
        .replace(/\[Nombre\]/g, nombre)
        .replace(/\[Cédula\]/g, cedula)
        .replace(/\[Fecha\]/g, fechaStr)
        .replace(/\[Hora\]/g, horaStr);
        
    elements.docConsentimiento.innerHTML = textC;

    // Render Resguardo
    let textR = legalTexts.resguardo
        .replace(/\[Nombre\]/g, nombre)
        .replace(/\[Cédula\]/g, cedula)
        .replace(/\[Lugar\]/g, lugar)
        .replace(/\[Fecha\]/g, fechaStr);
        
    elements.docResguardo.innerHTML = textR;
}

// --- Canvas Signatures Modal Logic ---
let canvasContext = null;
let isDrawing = false;
let currentSignatureTarget = null; // 'paciente-consentimiento' or 'paciente-resguardo'

function openSignatureModal(target) {
    currentSignatureTarget = target;
    elements.sigModal.classList.add('open');
    
    // Setup Canvas viewport resolution matching display size
    const rect = elements.sigCanvas.getBoundingClientRect();
    elements.sigCanvas.width = rect.width;
    elements.sigCanvas.height = rect.height;
    
    canvasContext = elements.sigCanvas.getContext('2d');
    canvasContext.strokeStyle = '#9d4edd'; // amethyst purple line drawing
    canvasContext.lineWidth = 3;
    canvasContext.lineCap = 'round';
    canvasContext.lineJoin = 'round';
    
    // Reset Canvas drawing triggers
    clearSignatureCanvas();
    bindCanvasListeners();
}

function closeSignatureModal() {
    elements.sigModal.classList.remove('open');
    unbindCanvasListeners();
    currentSignatureTarget = null;
}

function clearSignatureCanvas() {
    if (canvasContext) {
        canvasContext.clearRect(0, 0, elements.sigCanvas.width, elements.sigCanvas.height);
        
        // Draw a light grey baseline
        canvasContext.beginPath();
        canvasContext.strokeStyle = 'rgba(255,255,255,0.08)';
        canvasContext.lineWidth = 1;
        canvasContext.setLineDash([5, 5]);
        canvasContext.moveTo(20, elements.sigCanvas.height - 40);
        canvasContext.lineTo(elements.sigCanvas.width - 20, elements.sigCanvas.height - 40);
        canvasContext.stroke();
        canvasContext.setLineDash([]); // Reset
        canvasContext.strokeStyle = '#9d4edd'; // restore draw stroke
        canvasContext.lineWidth = 3;
    }
}

function saveSignature() {
    if (!currentSignatureTarget) return;
    
    // Convert canvas to DataURL base64 PNG
    const dataUrl = elements.sigCanvas.toDataURL();
    state.signatures[currentSignatureTarget] = dataUrl;
    
    // Display preview image in UI block
    const imgEl = document.getElementById(`img-sign-${currentSignatureTarget}`);
    const placeholder = document.querySelector(`#sign-box-${currentSignatureTarget} .sign-placeholder`);
    
    if (imgEl && placeholder) {
        imgEl.src = dataUrl;
        imgEl.classList.remove('hidden');
        placeholder.classList.add('hidden');
    }
    
    // Update signature status details
    const now = new Date();
    const dateStr = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById(`meta-${currentSignatureTarget}`).textContent = `Firmado el ${dateStr}`;
    document.getElementById(`meta-${currentSignatureTarget}`).style.color = 'var(--color-accent-teal)';
    
    closeSignatureModal();
    showToast('Firma guardada exitosamente.', 'check-circle');
    saveStateToLocalStorage();
    updateProgressDisplay();
}

// Canvas Touch/Mouse Drawing Bindings
function bindCanvasListeners() {
    const canvas = elements.sigCanvas;
    
    // Clear canvas trigger
    elements.btnClearCanvas.addEventListener('click', clearSignatureCanvas);
    elements.btnSaveCanvas.addEventListener('click', saveSignature);
    
    // Touch events for tablets/mobiles
    canvas.addEventListener('touchstart', drawStartTouch, { passive: false });
    canvas.addEventListener('touchmove', drawMoveTouch, { passive: false });
    canvas.addEventListener('touchend', drawEnd);
    
    // Mouse events for desktop browsers
    canvas.addEventListener('mousedown', drawStartMouse);
    canvas.addEventListener('mousemove', drawMoveMouse);
    canvas.addEventListener('mouseup', drawEnd);
    canvas.addEventListener('mouseleave', drawEnd);
}

function unbindCanvasListeners() {
    const canvas = elements.sigCanvas;
    elements.btnClearCanvas.removeEventListener('click', clearSignatureCanvas);
    elements.btnSaveCanvas.removeEventListener('click', saveSignature);
    
    canvas.removeEventListener('touchstart', drawStartTouch);
    canvas.removeEventListener('touchmove', drawMoveTouch);
    canvas.removeEventListener('touchend', drawEnd);
    
    canvas.removeEventListener('mousedown', drawStartMouse);
    canvas.removeEventListener('mousemove', drawMoveMouse);
    canvas.removeEventListener('mouseup', drawEnd);
    canvas.removeEventListener('mouseleave', drawEnd);
}

function getCanvasCoordinates(e, type) {
    const rect = elements.sigCanvas.getBoundingClientRect();
    if (type === 'touch') {
        const touch = e.touches[0];
        return {
            x: touch.clientX - rect.left,
            y: touch.clientY - rect.top
        };
    }
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

function drawStartMouse(e) {
    isDrawing = true;
    const coords = getCanvasCoordinates(e, 'mouse');
    canvasContext.beginPath();
    canvasContext.moveTo(coords.x, coords.y);
}

function drawMoveMouse(e) {
    if (!isDrawing) return;
    const coords = getCanvasCoordinates(e, 'mouse');
    canvasContext.lineTo(coords.x, coords.y);
    canvasContext.stroke();
}

function drawStartTouch(e) {
    e.preventDefault();
    isDrawing = true;
    const coords = getCanvasCoordinates(e, 'touch');
    canvasContext.beginPath();
    canvasContext.moveTo(coords.x, coords.y);
}

function drawMoveTouch(e) {
    e.preventDefault();
    if (!isDrawing) return;
    const coords = getCanvasCoordinates(e, 'touch');
    canvasContext.lineTo(coords.x, coords.y);
    canvasContext.stroke();
}

function drawEnd() {
    isDrawing = false;
}

// --- Summary Diagnostics & Scheduling ---
function updateFinalReportSummary() {
    const score = parseInt(elements.detoxTotalVal.textContent) || 0;
    
    // Live fields auto-diligenced sync to summary dashboard
    document.getElementById('sum-name').textContent = document.getElementById('p-nombre').value || 'Sin Registro';
    document.getElementById('sum-cedula').textContent = document.getElementById('p-cedula').value || 'Sin Registro';
    document.getElementById('sum-imc').textContent = elements.inputImc.value ? `${elements.inputImc.value} (${elements.imcStatusText.textContent})` : 'Sin Datos';
    
    const pa = document.getElementById('f-pa').value;
    document.getElementById('sum-pa').textContent = pa ? pa : 'Sin Datos';
    
    const alergias = document.getElementById('p-alergias').value.trim();
    document.getElementById('sum-alergias').textContent = alergias ? alergias : 'Ninguna declarada';

    // Patologicos list checked names
    const checkedPats = [];
    document.querySelectorAll('input[name="patologicos"]:checked').forEach(c => {
        checkedPats.push(c.parentElement.querySelector('.disease-name').textContent.trim());
    });
    document.getElementById('sum-patologicos').textContent = checkedPats.length > 0 ? checkedPats.join(', ') : 'Ninguno seleccionado';

    // Tox diagnostic details
    const toxBadge = document.getElementById('tox-badge-final');
    const toxIcon = document.getElementById('tox-icon-final');
    const toxText = document.getElementById('tox-text-final');
    const recommendedDoses = document.getElementById('recommended-doses-val');
    const summaryDetoxScore = document.getElementById('summary-detox-score');
    const summaryDetoxRange = document.getElementById('summary-detox-range');
    
    summaryDetoxScore.textContent = `${score} / 236 pts`;
    
    let ampollas = 2;
    if (score <= 50) {
        ampollas = 2;
        toxBadge.className = 'toxicity-badge-glow low';
        toxText.textContent = 'Bajo';
        recommendedDoses.textContent = '2 Ampollas';
        summaryDetoxRange.textContent = '0 - 50 Puntos (2 Ampollas)';
        toxIcon.setAttribute('data-lucide', 'shield-check');
    } else if (score > 50 && score <= 100) {
        ampollas = 3;
        toxBadge.className = 'toxicity-badge-glow med';
        toxText.textContent = 'Moderado';
        recommendedDoses.textContent = '3 Ampollas';
        summaryDetoxRange.textContent = '51 - 100 Puntos (3 Ampollas)';
        toxIcon.setAttribute('data-lucide', 'shield-alert');
    } else {
        ampollas = 4;
        toxBadge.className = 'toxicity-badge-glow high';
        toxText.textContent = 'Alto';
        recommendedDoses.textContent = '4 Ampollas';
        summaryDetoxRange.textContent = 'Más de 100 Puntos (4 Ampollas)';
        toxIcon.setAttribute('data-lucide', 'skull');
    }
    
    lucide.createIcons();
    
    // Update toxicity needle for summary section 10
    updateToxicityNeedle(score);
    
    // Automatically build scheduler sessions:
    // Low score: 4 sessions. Moderate: 5 sessions. High: 6 sessions.
    const qtySessions = score <= 50 ? 4 : score <= 100 ? 5 : 6;
    buildTimeline(false, qtySessions);
}

function buildTimeline(forceReset = false, sessionCount = 5) {
    const existingSessions = elements.timelineContainer.querySelectorAll('.timeline-item');
    
    // If not forcing reset and we already have sessions built, preserve them
    if (!forceReset && existingSessions.length > 0) {
        return;
    }
    
    elements.timelineContainer.innerHTML = '';
    const today = new Date();
    
    for (let i = 1; i <= sessionCount; i++) {
        // Calculate date: Today + 7 * (i - 1) days (First session is today)
        const sessionDate = new Date(today);
        sessionDate.setDate(today.getDate() + (7 * (i - 1)));
        
        const yyyy = sessionDate.getFullYear();
        const mm = String(sessionDate.getMonth() + 1).padStart(2, '0');
        const dd = String(sessionDate.getDate()).padStart(2, '0');
        const formattedDate = `${yyyy}-${mm}-${dd}`;
        
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        timelineItem.innerHTML = `
            <div class="t-session-no">Sesión ${i}</div>
            <div class="t-date-wrapper">
                <input type="date" class="session-date-picker" data-session="${i}" value="${formattedDate}">
            </div>
            <div class="t-notes-wrapper">
                <input type="text" class="session-nurse-notes" data-session="${i}" placeholder="Notas de enfermería para la sesión ${i}...">
            </div>
        `;
        elements.timelineContainer.appendChild(timelineItem);
    }
    
    // Bind change listener to new inputs
    elements.timelineContainer.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('change', saveStateToLocalStorage);
    });
}

// --- LocalStorage Auto-Save States ---
function saveStateToLocalStorage() {
    const data = {
        nombre: document.getElementById('p-nombre').value,
        cedula: document.getElementById('p-cedula').value,
        celular: document.getElementById('p-celular').value,
        fnacimiento: document.getElementById('p-fnacimiento').value,
        sexo: document.getElementById('p-sexo').value,
        domicilio: document.getElementById('p-domicilio').value,
        lugar: document.getElementById('p-lugar').value,
        estadocivil: document.getElementById('p-estadocivil').value,
        instagram: document.getElementById('p-instagram').value,
        facebook: document.getElementById('p-facebook').value,
        email: document.getElementById('p-email').value,
        motivo: document.getElementById('p-motivo').value,
        
        // Checklist
        patologicos: Array.from(document.querySelectorAll('input[name="patologicos"]:checked')).map(c => c.value),
        alergias: document.getElementById('p-alergias').value,

        // Lifestyle toggles & texts
        lifestyle: {
            alcohol: { checked: document.getElementById('life-alcohol-chk').checked, value: document.querySelector('textarea[name="alcohol_details"]').value },
            tabaco: { checked: document.getElementById('life-tabaco-chk').checked, value: document.querySelector('textarea[name="tabaquismo_details"]').value },
            drogas: { checked: document.getElementById('life-drogas-chk').checked, value: document.querySelector('textarea[name="drogas_details"]').value },
            otros: { checked: document.getElementById('life-otros-chk').checked, value: document.querySelector('textarea[name="otros_details"]').value }
        },

        // Physical Exam
        exploracion: {
            pa: document.getElementById('f-pa').value,
            fc: document.getElementById('f-fc').value,
            fr: document.getElementById('f-fr').value,
            temp: document.getElementById('f-temp').value,
            spo2: document.getElementById('f-spo2').value,
            talla: elements.inputTalla.value,
            peso: elements.inputPeso.value
        },

        // Anthropometrics
        antro: {
            pre_alt: document.getElementById('a-pre-abd-alto').value,
            pre_med: document.getElementById('a-pre-abd-medio').value,
            pre_baj: document.getElementById('a-pre-abd-bajo').value,
            pre_bra_der: document.getElementById('a-pre-brazo-der').value,
            pre_bra_izq: document.getElementById('a-pre-brazo-izq').value,
            pos_alt: document.getElementById('a-pos-abd-alto').value,
            pos_med: document.getElementById('a-pos-abd-medio').value,
            pos_baj: document.getElementById('a-pos-abd-bajo').value,
            pos_bra_der: document.getElementById('a-pos-brazo-der').value,
            pos_bra_izq: document.getElementById('a-pos-brazo-izq').value
        },

        // Systems
        sistemas: {
            circulatorio: document.querySelector('textarea[name="sistema_circulatorio"]').value,
            nervioso: document.querySelector('textarea[name="sistema_nervioso"]').value,
            respiratorio: document.querySelector('textarea[name="sistema_respiratorio"]').value,
            digestivo: document.querySelector('textarea[name="sistema_digestivo"]').value,
            oseo: document.querySelector('textarea[name="sistema_oseo_muscular"]').value
        },

        // Female
        female: {
            embarazo: document.querySelector('input[name="sf_embarazo"]:checked')?.value || 'No',
            lactancia: document.querySelector('input[name="sf_lactancia"]:checked')?.value || 'No',
            diu: document.querySelector('input[name="sf_diu"]:checked')?.value || 'No',
            anticonceptivos: document.querySelector('input[name="sf_anticonceptivos"]:checked')?.value || 'No',
            climaterio: document.querySelector('input[name="sf_climaterio"]:checked')?.value || 'No',
            reemplazo: document.querySelector('input[name="sf_reemplazo"]:checked')?.value || 'No',
            fupm: document.getElementById('sf-fupm').value
        },

        // Detox points
        detoxScores: state.detoxScores,

        // Timeline Schedule Sessions
        timeline: Array.from(elements.timelineContainer.querySelectorAll('.timeline-item')).map(item => ({
            session: item.querySelector('.t-session-no').textContent,
            date: item.querySelector('.session-date-picker').value,
            notes: item.querySelector('.session-nurse-notes').value
        })),

        general_notes: document.getElementById('nurse-general-notes').value,

        // Base64 Signature Images
        signatures: state.signatures
    };

    localStorage.setItem('sueroterapia_state', JSON.stringify(data));
}

function loadStateFromLocalStorage() {
    const raw = localStorage.getItem('sueroterapia_state');
    if (!raw) {
        // Run initial legal texts replacement with empty values
        syncPatientDataToLegal();
        return;
    }

    try {
        const data = JSON.parse(raw);

        // Map Patient Basic Fields
        document.getElementById('p-nombre').value = data.nombre || '';
        document.getElementById('p-cedula').value = data.cedula || '';
        document.getElementById('p-celular').value = data.celular || '';
        document.getElementById('p-fnacimiento').value = data.fnacimiento || '';
        document.getElementById('p-sexo').value = data.sexo || '';
        document.getElementById('p-domicilio').value = data.domicilio || '';
        document.getElementById('p-lugar').value = data.lugar || 'Bogotá, Colombia';
        document.getElementById('p-estadocivil').value = data.estadocivil || '';
        document.getElementById('p-instagram').value = data.instagram || '';
        document.getElementById('p-facebook').value = data.facebook || '';
        document.getElementById('p-email').value = data.email || '';
        document.getElementById('p-motivo').value = data.motivo || '';
        
        // Trigger calc
        calculateAge();
        
        // Set Sex to trigger Female fields step if necessary
        if (data.sexo === 'Femenino') {
            state.isFemale = true;
            state.totalSteps = 10;
            document.getElementById('section-salud-femenina').style.display = null;
        } else {
            state.isFemale = false;
            state.totalSteps = 9;
            document.getElementById('section-salud-femenina').style.display = 'none';
        }

        // Checklist patológicos
        if (data.patologicos && Array.isArray(data.patologicos)) {
            data.patologicos.forEach(val => {
                const chk = document.querySelector(`input[name="patologicos"][value="${val}"]`);
                if (chk) chk.checked = true;
            });
        }
        document.getElementById('p-alergias').value = data.alergias || '';

        // Lifestyle Toggles
        if (data.lifestyle) {
            document.getElementById('life-alcohol-chk').checked = data.lifestyle.alcohol.checked;
            document.querySelector('textarea[name="alcohol_details"]').value = data.lifestyle.alcohol.value;
            if (data.lifestyle.alcohol.checked) document.getElementById('detail-alcohol').parentElement.classList.add('open');

            document.getElementById('life-tabaco-chk').checked = data.lifestyle.tabaco.checked;
            document.querySelector('textarea[name="tabaquismo_details"]').value = data.lifestyle.tabaco.value;
            if (data.lifestyle.tabaco.checked) document.getElementById('detail-tabaquismo').parentElement.classList.add('open');

            document.getElementById('life-drogas-chk').checked = data.lifestyle.drogas.checked;
            document.querySelector('textarea[name="drogas_details"]').value = data.lifestyle.drogas.value;
            if (data.lifestyle.drogas.checked) document.getElementById('detail-drogas').parentElement.classList.add('open');

            document.getElementById('life-otros-chk').checked = data.lifestyle.otros.checked;
            document.querySelector('textarea[name="otros_details"]').value = data.lifestyle.otros.value;
            if (data.lifestyle.otros.checked) document.getElementById('detail-otros').parentElement.classList.add('open');
        }

        // Physical Exam
        if (data.exploracion) {
            document.getElementById('f-pa').value = data.exploracion.pa || '';
            document.getElementById('f-fc').value = data.exploracion.fc || '';
            document.getElementById('f-fr').value = data.exploracion.fr || '';
            document.getElementById('f-temp').value = data.exploracion.temp || '';
            document.getElementById('f-spo2').value = data.exploracion.spo2 || '';
            elements.inputTalla.value = data.exploracion.talla || '';
            elements.inputPeso.value = data.exploracion.peso || '';
            
            calculateImc();
        }

        // Anthropometrics
        if (data.antro) {
            document.getElementById('a-pre-abd-alto').value = data.antro.pre_alt || '';
            document.getElementById('a-pre-abd-medio').value = data.antro.pre_med || '';
            document.getElementById('a-pre-abd-bajo').value = data.antro.pre_baj || '';
            document.getElementById('a-pre-brazo-der').value = data.antro.pre_bra_der || '';
            document.getElementById('a-pre-brazo-izq').value = data.antro.pre_bra_izq || '';
            document.getElementById('a-pos-abd-alto').value = data.antro.pos_alt || '';
            document.getElementById('a-pos-abd-medio').value = data.antro.pos_med || '';
            document.getElementById('a-pos-abd-bajo').value = data.antro.pos_baj || '';
            document.getElementById('a-pos-brazo-der').value = data.antro.pos_bra_der || '';
            document.getElementById('a-pos-brazo-izq').value = data.antro.pos_bra_izq || '';
            
            handleAnthroComparison();
        }

        // Systems
        if (data.sistemas) {
            document.querySelector('textarea[name="sistema_circulatorio"]').value = data.sistemas.circulatorio || '';
            document.querySelector('textarea[name="sistema_nervioso"]').value = data.sistemas.nervioso || '';
            document.querySelector('textarea[name="sistema_respiratorio"]').value = data.sistemas.respiratorio || '';
            document.querySelector('textarea[name="sistema_digestivo"]').value = data.sistemas.digestivo || '';
            document.querySelector('textarea[name="sistema_oseo_muscular"]').value = data.sistemas.oseo || '';
        }

        // Female radio states
        if (data.female && state.isFemale) {
            const setRadio = (name, val) => {
                const rad = document.querySelector(`input[name="${name}"][value="${val}"]`);
                if (rad) rad.checked = true;
            };
            setRadio('sf_embarazo', data.female.embarazo);
            setRadio('sf_lactancia', data.female.lactancia);
            setRadio('sf_diu', data.female.diu);
            setRadio('sf_anticonceptivos', data.female.anticonceptivos);
            setRadio('sf_climaterio', data.female.climaterio);
            setRadio('sf_reemplazo', data.female.reemplazo);
            document.getElementById('sf-fupm').value = data.female.fupm || '';
        }

        // Detox Scores restore
        if (data.detoxScores) {
            state.detoxScores = data.detoxScores;
            // Highlight buttons
            Object.keys(state.detoxScores).forEach(qId => {
                const val = state.detoxScores[qId];
                const btn = document.querySelector(`.score-btn[data-q-id="${qId}"][data-score="${val}"]`);
                if (btn) {
                    const group = btn.parentElement.querySelectorAll('.score-btn');
                    group.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                }
            });
            calculateDetoxTotal();
        }

        // Restore scheduling
        if (data.timeline && Array.isArray(data.timeline) && data.timeline.length > 0) {
            elements.timelineContainer.innerHTML = '';
            data.timeline.forEach(t => {
                const i = t.session.replace('Sesión ', '');
                const timelineItem = document.createElement('div');
                timelineItem.className = 'timeline-item';
                timelineItem.innerHTML = `
                    <div class="t-session-no">${t.session}</div>
                    <div class="t-date-wrapper">
                        <input type="date" class="session-date-picker" data-session="${i}" value="${t.date}">
                    </div>
                    <div class="t-notes-wrapper">
                        <input type="text" class="session-nurse-notes" data-session="${i}" value="${t.notes}" placeholder="Notas de enfermería para la sesión ${i}...">
                    </div>
                `;
                elements.timelineContainer.appendChild(timelineItem);
            });
            // Re-hook listeners
            elements.timelineContainer.querySelectorAll('input').forEach(inp => {
                inp.addEventListener('change', saveStateToLocalStorage);
            });
        }
        
        document.getElementById('nurse-general-notes').value = data.general_notes || '';

        // Signatures Restore
        if (data.signatures) {
            state.signatures = data.signatures;
            Object.keys(state.signatures).forEach(key => {
                const url = state.signatures[key];
                if (url) {
                    const img = document.getElementById(`img-sign-${key}`);
                    const pl = document.querySelector(`#sign-box-${key} .sign-placeholder`);
                    if (img && pl) {
                        img.src = url;
                        img.classList.remove('hidden');
                        pl.classList.add('hidden');
                        
                        document.getElementById(`meta-${key}`).textContent = 'Firmado (restaurado)';
                        document.getElementById(`meta-${key}`).style.color = 'var(--color-accent-teal)';
                    }
                }
            });
        }

        // Live legal replacements trigger
        syncPatientDataToLegal();
        
        // Progress UI refresh
        updateProgressDisplay();
        
    } catch(err) {
        console.error("Error reading saved state from localStorage:", err);
    }
}

// --- Live Toast Messages Helper ---
let toastTimer = null;
function showToast(msg, iconName = 'info') {
    const toast = elements.toast;
    const label = document.getElementById('toast-msg');
    const icon = document.getElementById('toast-icon');
    
    label.textContent = msg;
    icon.setAttribute('data-lucide', iconName);
    lucide.createIcons();
    
    toast.classList.add('show');
    
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

// --- Toxicity Needle Updater ---
function updateToxicityNeedle(score) {
    // Max meaningful score for display: 200 (anything above 100 is already "high")
    const MAX_DISPLAY = 200;
    const pct = Math.min((score / MAX_DISPLAY) * 100, 99);
    
    const needle8 = document.getElementById('tox-needle-8');
    const needle10 = document.getElementById('tox-needle-10');
    
    if (needle8) needle8.style.left = `${pct}%`;
    if (needle10) needle10.style.left = `${pct}%`;
    
    // Update ampolla recommendation label in section 8
    const recLabel = document.getElementById('scale8-ampolla-rec');
    if (recLabel) {
        let ampollas = 2;
        if (score > 50 && score <= 100) ampollas = 3;
        else if (score > 100) ampollas = 4;
        recLabel.innerHTML = `💉 Recomendado: <strong>${ampollas} Ampollas</strong>`;
    }
}

// --- Light / Dark Mode Toggle ---
function toggleTheme() {
    const body = document.body;
    const isLight = body.classList.toggle('light-mode');
    
    const iconLight = document.getElementById('theme-icon-light');
    const iconDark = document.getElementById('theme-icon-dark');
    
    if (isLight) {
        iconLight.classList.add('hidden');
        iconDark.classList.remove('hidden');
        localStorage.setItem('theme', 'light');
    } else {
        iconLight.classList.remove('hidden');
        iconDark.classList.add('hidden');
        localStorage.setItem('theme', 'dark');
    }
}
