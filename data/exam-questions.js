/**
 * Pool della simulazione d'esame.
 *
 * Domande originali scritte sul modello di una simulazione ufficiale IIBA
 * dell'esame ECBA: tre domande su quattro sono scenari in seconda persona
 * ("You are…", "Your team…"), le opzioni sono brevi, i qualificatori BEST,
 * MOST, FIRST e NEXT sono in maiuscolo, e molte domande chiedono quale task o
 * quale concetto del BACCM corrisponde a una situazione. I task portano i nomi
 * del Business Analysis Standard e delle task card IIBA, per esempio "Trace
 * Requirements and Designs" al posto del "Trace Requirements" del BABOK v3.
 * Il testo della simulazione ufficiale non è riprodotto.
 *
 * Solo la simulazione d'esame pesca da qui. L'esercizio per dominio e le
 * sezioni su tecniche e competenze usano data/questions.js e data/topics.js.
 *
 * Campi come in data/questions.js; gli id cominciano con S seguito dal dominio.
 */
window.ECBA_EXAM_QUESTIONS = [

  /* ==========================================================================
     DOMINIO 1 — Understanding Business Analysis (20% · 10 domande su 50)
     ========================================================================== */

  // 1.1 Define Business Analysis

  {
    id: "S1-01", domain: 1, activity: "1.1", style: "knowledge",
    source: "The Business Analysis Standard, 2 · BABOK Guide, 1.2",
    stem: "Which statement BEST describes business analysis?",
    options: [
      { id: "A", text: "Enabling change by defining needs and recommending solutions that deliver value" },
      { id: "B", text: "Managing scope, schedule, and budget so that a change is delivered on time" },
      { id: "C", text: "Writing the technical specifications that development teams build from" },
      { id: "D", text: "Testing solutions against approved requirements before they are released" }
    ],
    answer: "A",
    explanation: "Lo Standard e il BABOK definiscono la business analysis come la pratica che abilita il cambiamento definendo i bisogni e raccomandando soluzioni che portano valore agli stakeholder. Gestire scope, tempi e budget è project management; scrivere specifiche tecniche e fare test sono attività adiacenti, con cui collabora ma che non la definiscono."
  },

  {
    id: "S1-02", domain: 1, activity: "1.1", style: "applied",
    source: "The Business Analysis Standard, 2 e 4.1",
    stem: "You work as a product owner and do not hold the title of business analyst. In a planning session, you clarify why customers abandon the checkout, compare possible fixes, and estimate the value of each. Which statement BEST describes the work you are doing?",
    options: [
      { id: "A", text: "It is business analysis, even though your title differs" },
      { id: "B", text: "It is project management, since you are planning delivery" },
      { id: "C", text: "It is business analysis only if a certified analyst reviews it" },
      { id: "D", text: "It is product management, so business analysis does not apply" }
    ],
    answer: "A",
    explanation: "La business analysis non è legata a un job title: è un insieme di competenze che chiunque può applicare. Chiarire perché i clienti abbandonano il carrello, confrontare le soluzioni e stimarne il valore è business analysis, qualunque sia il ruolo. Nessuna certificazione è un prerequisito, e il fatto di pianificare non la trasforma in project management."
  },

  {
    id: "S1-03", domain: 1, activity: "1.1", style: "applied",
    source: "The Business Analysis Standard, 2.4",
    stem: "Six months after a new invoicing system went live, the sponsor asks whether business analysis still has a role now that the project is closed. What is the BEST answer?",
    options: [
      { id: "A", text: "Yes, monitoring outcomes and finding further improvements" },
      { id: "B", text: "No, business analysis ends when the solution is accepted" },
      { id: "C", text: "Only if end users raise new requirements for the system" },
      { id: "D", text: "Only to close the defects still open from testing" }
    ],
    answer: "A",
    explanation: "La business analysis non è confinata al ciclo di vita di un progetto e non si ferma all'implementazione: continua a monitorare e valutare gli outcome per migliorare la prestazione, la funzione critica che lo Standard chiama performance enhancement. Le altre risposte la limitano alla consegna o a richieste occasionali."
  },

  {
    id: "S1-04", domain: 1, activity: "1.1", style: "applied",
    source: "The Business Analysis Standard, 2",
    stem: "Your organization wants to understand where business analysis adds value. A director claims it is only useful for IT projects at the operational level. How should you respond?",
    options: [
      { id: "A", text: "It applies at strategic, tactical, and operational levels" },
      { id: "B", text: "It is mainly useful for strategy, not for operations" },
      { id: "C", text: "It is limited to initiatives that change software systems" },
      { id: "D", text: "It applies only once a project charter has been approved" }
    ],
    answer: "A",
    explanation: "La business analysis è critica a tutti e tre i livelli organizzativi, strategico, tattico e operativo, e non riguarda soltanto l'IT: abilita il cambiamento in qualunque area dell'impresa. Nessuna delle limitazioni proposte dalle altre opzioni compare nello Standard."
  },

  // 1.2 Business Analysis Core Concept Model (BACCM)

  {
    id: "S1-05", domain: 1, activity: "1.2", style: "applied",
    source: "The Business Analysis Standard, 2.2",
    stem: "A regional bank receives a regulator's warning that its loan approvals take too long. You recommend an online pre-approval tool that checks credit data automatically. Which BACCM core concept does your recommendation represent?",
    options: [
      { id: "A", text: "Solution" },
      { id: "B", text: "Context" },
      { id: "C", text: "Need" },
      { id: "D", text: "Change" }
    ],
    answer: "A",
    explanation: "La raccomandazione è un modo specifico di soddisfare un bisogno in un contesto: è una Solution. L'avvertimento del regolatore fa parte del Context, l'esigenza di approvare i prestiti più in fretta è il Need, e la trasformazione che lo strumento porterà è il Change."
  },

  {
    id: "S1-06", domain: 1, activity: "1.2", style: "applied",
    source: "The Business Analysis Standard, 2.2",
    stem: "While analyzing a ticketing change for a city transit agency, you list factors such as new accessibility laws, seasonal ridership peaks, union agreements, and the agency's culture. Which BACCM core concept are you describing?",
    options: [
      { id: "A", text: "Context" },
      { id: "B", text: "Stakeholder" },
      { id: "C", text: "Need" },
      { id: "D", text: "Value" }
    ],
    answer: "A",
    explanation: "Leggi, stagionalità, accordi sindacali e cultura sono circostanze che influenzano il cambiamento, ne sono influenzate e aiutano a comprenderlo: è la definizione di Context. Stakeholder sarebbe chi ha una relazione con il cambiamento; il Need è il problema o l'opportunità; il Value è il valore per uno stakeholder."
  },

  {
    id: "S1-07", domain: 1, activity: "1.2", style: "applied",
    source: "The Business Analysis Standard, 2.2",
    stem: "A hotel chain notices that online bookings have dropped since a competitor launched a loyalty program, and leadership asks you to look into it. In BACCM terms, what does the drop in online bookings represent?",
    options: [
      { id: "A", text: "Need" },
      { id: "B", text: "Solution" },
      { id: "C", text: "Change" },
      { id: "D", text: "Value" }
    ],
    answer: "A",
    explanation: "Il calo delle prenotazioni è un problema da affrontare, cioè un Need. Il programma fedeltà del concorrente appartiene al Context; un'eventuale risposta, come un nuovo programma, sarebbe la Solution, e la trasformazione per realizzarla il Change."
  },

  {
    id: "S1-08", domain: 1, activity: "1.2", style: "applied",
    source: "The Business Analysis Standard, 2.2",
    stem: "After a new self-service portal went live, call volumes dropped, but customers now ask for live chat because they cannot reach an agent quickly. Which BACCM relationship does this illustrate?",
    options: [
      { id: "A", text: "A change can create new needs" },
      { id: "B", text: "A solution satisfies needs permanently" },
      { id: "C", text: "A solution removes the need for stakeholders" },
      { id: "D", text: "Context is fixed once a change is made" }
    ],
    answer: "A",
    explanation: "Il BACCM descrive due direzioni: i bisogni causano cambiamenti, e i cambiamenti possono causare nuovi bisogni, riducendo o aumentando il valore delle soluzioni esistenti. Il portale ha generato il bisogno di una chat dal vivo. Il contesto non è mai fisso: è dinamico, influenza il cambiamento e ne è influenzato."
  },

  {
    id: "S1-09", domain: 1, activity: "1.2", style: "knowledge",
    source: "The Business Analysis Standard, 2.3",
    stem: "Which of the following is a stated use of the BACCM?",
    options: [
      { id: "A", text: "Communicating about business analysis with a common language" },
      { id: "B", text: "Selecting the delivery methodology for an initiative" },
      { id: "C", text: "Estimating the budget needed for business analysis work" },
      { id: "D", text: "Assigning responsibilities to members of the project team" }
    ],
    answer: "A",
    explanation: "Il BACCM è un thinking model e un organizing model: serve, fra l'altro, a descrivere la business analysis, a comunicare con un linguaggio comune, a valutare le relazioni fra i sei concetti e a considerare qualità e completezza del lavoro. Non è un processo: non sceglie metodologie, non stima budget e non assegna responsabilità."
  },

  {
    id: "S1-10", domain: 1, activity: "1.2", style: "knowledge",
    source: "BABOK Guide, 5 (Core Concept Model)",
    stem: "How does a business analysis professional apply the Change concept of the BACCM when managing the requirements life cycle?",
    options: [
      { id: "A", text: "Manage how proposed changes to requirements and designs are evaluated" },
      { id: "B", text: "Maintain requirements so they can be reused on later initiatives" },
      { id: "C", text: "Trace requirements and designs to the solution components" },
      { id: "D", text: "Keep stakeholders' agreement and approval of requirements current" }
    ],
    answer: "A",
    explanation: "Nel ciclo di vita dei requisiti il BACCM si applica così: Change = gestire come si valutano le modifiche proposte a requisiti e design; Value = mantenere i requisiti per riusarli oltre l'iniziativa; Solution = tracciare requisiti e design verso i componenti della soluzione; Stakeholder = mantenere comprensione, accordo e approvazione. Solo {A} corrisponde al concetto di Change."
  },

  {
    id: "S1-11", domain: 1, activity: "1.2", style: "applied",
    source: "The Business Analysis Standard, 2.2",
    stem: "You are mapping the BACCM for a new employee onboarding app. HR wants faster onboarding, IT wants fewer access requests, and new hires want to be productive on day one. What do these three groups represent in the BACCM?",
    options: [
      { id: "A", text: "Stakeholders, each of whom may perceive value differently" },
      { id: "B", text: "Needs, because each group describes a separate problem" },
      { id: "C", text: "Context, because they shape the environment of the change" },
      { id: "D", text: "Solutions, because each group proposes what to build" }
    ],
    answer: "A",
    explanation: "Gruppi o individui in relazione con il cambiamento, il bisogno o la soluzione sono Stakeholder; il valore è sempre valore per uno stakeholder in un contesto, quindi ciascun gruppo può percepirlo in modo diverso. Ciò che i gruppi desiderano esprime i loro bisogni, ma i gruppi in sé sono stakeholder."
  },

  {
    id: "S1-12", domain: 1, activity: "1.2", style: "applied",
    source: "The Business Analysis Standard, 2.2",
    stem: "Your organization is moving its customer records from spreadsheets to a cloud CRM, retraining staff and rewriting procedures along the way. Which BACCM concept BEST describes this transformation?",
    options: [
      { id: "A", text: "Change" },
      { id: "B", text: "Solution" },
      { id: "C", text: "Need" },
      { id: "D", text: "Context" }
    ],
    answer: "A",
    explanation: "Il Change è l'atto di trasformazione in risposta a un bisogno: qui è il passaggio dai fogli di calcolo al CRM, con formazione e nuove procedure. Il CRM in sé è la Solution, il motivo del passaggio è il Need, e l'ambiente in cui avviene è il Context."
  },

  // 1.3 Importance of Business Analysis

  {
    id: "S1-13", domain: 1, activity: "1.3", style: "applied",
    source: "The Business Analysis Standard, 2.4",
    stem: "Three departments each want their own reporting tool, and none of them shares data with the others. Leadership asks how business analysis can help. Which critical function of business analysis applies MOST directly?",
    options: [
      { id: "A", text: "Stakeholder collaboration" },
      { id: "B", text: "Performance enhancement" },
      { id: "C", text: "Risk management" },
      { id: "D", text: "Leadership support" }
    ],
    answer: "A",
    explanation: "Abbattere i silos e allineare prospettive diverse è la funzione critica di stakeholder collaboration. Performance enhancement riguarda il monitoraggio e il miglioramento continuo dopo l'implementazione; risk management l'identificazione proattiva dei rischi; leadership support l'aiuto ai leader nell'articolare scopo e obiettivi."
  },

  {
    id: "S1-14", domain: 1, activity: "1.3", style: "applied",
    source: "The Business Analysis Standard, 2.4",
    stem: "Your sponsor has twelve requested features and budget for four. You help rank them by their relative importance to the business goals. Which critical function of business analysis are you performing?",
    options: [
      { id: "A", text: "Needs prioritization" },
      { id: "B", text: "Value delivery" },
      { id: "C", text: "Problem understanding" },
      { id: "D", text: "Agility" }
    ],
    answer: "A",
    explanation: "Lo Standard descrive la needs prioritization come la bussola che orienta le risorse in base all'importanza relativa dei bisogni. Value delivery è generare cambiamento per portare valore; problem understanding va oltre i sintomi verso le cause; agility riguarda il sostegno ad approcci predittivi, adattivi e ibridi."
  },

  {
    id: "S1-15", domain: 1, activity: "1.3", style: "applied",
    source: "The Business Analysis Standard, 2.4",
    stem: "A warehouse manager asks you to add more pickers because orders ship late. Before agreeing, you study the pick paths and find that the stock layout forces long walks. Which critical function of business analysis does your approach demonstrate?",
    options: [
      { id: "A", text: "Problem understanding" },
      { id: "B", text: "Needs prioritization" },
      { id: "C", text: "Leadership support" },
      { id: "D", text: "Value-centric solutions" }
    ],
    answer: "A",
    explanation: "Andare oltre il sintomo, gli ordini in ritardo, per trovare la causa sottostante, la disposizione della merce, è la funzione critica di problem understanding. Solo dopo aver capito il problema ha senso confrontare soluzioni centrate sul valore."
  },

  {
    id: "S1-16", domain: 1, activity: "1.3", style: "knowledge",
    source: "The Business Analysis Standard, 2.4",
    stem: "According to The Business Analysis Standard, what is the goal when value cannot be delivered to every stakeholder?",
    options: [
      { id: "A", text: "Maximize value for the majority and manage others' concerns" },
      { id: "B", text: "Delay the change until every stakeholder agrees to it" },
      { id: "C", text: "Deliver value to the sponsor first and to others later" },
      { id: "D", text: "Split the solution so each group gets an equal share of value" }
    ],
    answer: "A",
    explanation: "Lo Standard riconosce che non sempre è possibile portare valore a tutti gli stakeholder: l'obiettivo è massimizzarlo per la maggioranza, affrontando e gestendo le preoccupazioni degli altri. Rinviare fino all'unanimità, privilegiare lo sponsor o dividere in parti uguali non sono indicazioni dello Standard."
  },

  // 1.4 Outcomes and Value Creation

  {
    id: "S1-17", domain: 1, activity: "1.4", style: "applied",
    source: "The Business Analysis Standard, 2 · BABOK Guide, 10.28",
    stem: "Your team has deployed a new field-service scheduling tool, and the sponsor wants to know whether the investment is paying off. How should metrics and KPIs be used at this stage?",
    options: [
      { id: "A", text: "To measure whether the tool produces the expected business outcomes" },
      { id: "B", text: "To count how many features were delivered in each release" },
      { id: "C", text: "To record how many hours the team spent on the project" },
      { id: "D", text: "To list the defects that were fixed during acceptance testing" }
    ],
    answer: "A",
    explanation: "Dopo l'implementazione metriche e KPI servono a capire se la soluzione produce gli outcome di business attesi, cioè se il valore si sta realizzando. Funzionalità consegnate, ore lavorate e difetti corretti misurano il progetto, non il valore per l'organizzazione."
  },

  {
    id: "S1-18", domain: 1, activity: "1.4", style: "applied",
    source: "The Business Analysis Standard, 2",
    stem: "A logistics company upgrades its security controls to avoid a regulatory fine and protect its existing contracts. Revenue will not increase. How should you describe the value of this change?",
    options: [
      { id: "A", text: "Preserved value, from avoiding losses and risks" },
      { id: "B", text: "Realized value, from new revenue and gains" },
      { id: "C", text: "No value, because revenue will not grow" },
      { id: "D", text: "Relative value, because two options are compared" }
    ],
    answer: "A",
    explanation: "Il valore può essere realizzato, con ritorni, guadagni e miglioramenti, oppure preservato, mitigando perdite, rischi e costi. Evitare una sanzione e proteggere i contratti esistenti preserva valore anche senza ricavi nuovi; dire che non c'è valore significa ridurlo alla sola dimensione monetaria."
  },

  {
    id: "S1-19", domain: 1, activity: "1.4", style: "knowledge",
    source: "The Business Analysis Standard, 2",
    stem: "Which of the following is an example of intangible value?",
    options: [
      { id: "A", text: "Improved employee morale after a process redesign" },
      { id: "B", text: "A reduction of operating costs by 15 percent" },
      { id: "C", text: "Twelve thousand euros saved in annual licenses" },
      { id: "D", text: "Two additional orders processed every hour" }
    ],
    answer: "A",
    explanation: "Il valore tangibile è misurabile direttamente, spesso in termini monetari; quello intangibile si misura solo indirettamente e ha spesso natura motivazionale o reputazionale, come il morale dei dipendenti. Riduzione dei costi, risparmi e produttività sono misurabili direttamente: valore tangibile."
  },

  {
    id: "S1-20", domain: 1, activity: "1.4", style: "applied",
    source: "The Business Analysis Standard, 2 · BABOK Guide, 7.6",
    stem: "Two options can modernize a claims process. Option A costs less and its benefits are certain; Option B costs more but may also improve customer loyalty, which is hard to quantify. How should you help the stakeholders decide?",
    options: [
      { id: "A", text: "Compare costs against all benefits, including uncertain ones" },
      { id: "B", text: "Choose Option A, because only certain benefits count" },
      { id: "C", text: "Choose Option B, because intangible benefits always win" },
      { id: "D", text: "Let the sponsor choose, since value cannot be compared" }
    ],
    answer: "A",
    explanation: "Per stabilire il valore si confrontano i costi con tutti i benefici, tangibili e intangibili, tenendo conto dell'incertezza; il valore può anche essere relativo, cioè valutato confrontando due opzioni dal punto di vista di un gruppo. Ignorare i benefici incerti o dare per scontato che vincano quelli intangibili sono due semplificazioni opposte."
  },

  {
    id: "S1-21", domain: 1, activity: "1.4", style: "knowledge",
    source: "The Business Analysis Standard, 2",
    stem: "When is value discovered in business analysis?",
    options: [
      { id: "A", text: "Throughout the initiative, as benefits are delivered" },
      { id: "B", text: "At the end, when the solution is formally accepted" },
      { id: "C", text: "At the start, when the business case is approved" },
      { id: "D", text: "Only during the post-implementation review" }
    ],
    answer: "A",
    explanation: "Lo Standard descrive il valore come qualcosa che si scopre lungo tutta l'iniziativa, man mano che i benefici vengono erogati nel modo più efficiente ed efficace possibile: non è un evento finale né un dato fissato una volta per tutte nel business case."
  },

  /* ==========================================================================
     DOMINIO 2 — Mindset for Effective Business Analysis (14% · 7 domande su 50)
     ========================================================================== */

  // 2.1 Importance of Mindset

  {
    id: "S2-01", domain: 2, activity: "2.1", style: "applied",
    source: "The Business Analysis Standard, 3.1",
    stem: "An initiative you inherited from another team uses a predictive plan. After talking with the sponsor, you realize the needs are still emerging, so you propose short iterations with frequent feedback. Which deliberate practice of an empowering mindset are you applying?",
    options: [
      { id: "A", text: "Deciding how to approach the work" },
      { id: "B", text: "Adopting appropriate principles" },
      { id: "C", text: "Being able to use foundational techniques" },
      { id: "D", text: "Actively developing foundational competencies" }
    ],
    answer: "A",
    explanation: "Lo Standard elenca sei fronti di pratica deliberata per sviluppare il mindset; scegliere fra un approccio predittivo, adattivo o ibrido in base alla situazione è «deciding how to approach the work». Adottare principi, usare tecniche fondazionali e sviluppare competenze sono gli altri fronti, ma non descrivono la scelta dell'approccio."
  },

  {
    id: "S2-02", domain: 2, activity: "2.1", style: "knowledge",
    source: "The Business Analysis Standard, 3.1",
    stem: "What is mindset, according to The Business Analysis Standard?",
    options: [
      { id: "A", text: "A mental framework that guides decisions, behaviour, and team dynamics" },
      { id: "B", text: "A documented method that defines how analysis work is performed" },
      { id: "C", text: "A set of techniques that is selected at the start of each initiative" },
      { id: "D", text: "A personality trait that some professionals simply have from birth" }
    ],
    answer: "A",
    explanation: "Il mindset è il quadro mentale che guida decisioni, comportamenti e dinamiche di team, e serve a muoversi con sicurezza quando non si può sapere esattamente che cosa fare. Non è un metodo documentato né un elenco di tecniche, e lo Standard insiste che si sviluppa con la pratica deliberata: non è un tratto innato."
  },

  {
    id: "S2-03", domain: 2, activity: "2.1", style: "applied",
    source: "The Business Analysis Standard, 3.1",
    stem: "Midway through an initiative, user feedback shows that a feature the team considered essential is rarely used. You suggest shifting effort to the features users actually rely on. Which ability supported by an empowering mindset are you showing?",
    options: [
      { id: "A", text: "Assessing context and adapting to feedback" },
      { id: "B", text: "Simplifying how knowledge is built and shared" },
      { id: "C", text: "Collaborating to build allies for change" },
      { id: "D", text: "Empathizing with impacted stakeholders" }
    ],
    answer: "A",
    explanation: "Fra le capacità che il mindset offre, lo Standard cita quella di valutare il contesto e adattarsi alla realtà e al feedback: è ciò che fai spostando l'impegno sulle funzionalità che gli utenti usano davvero. Le altre capacità esistono, ma descrivono la condivisione della conoscenza, la ricerca di alleati e l'empatia."
  },

  {
    id: "S2-04", domain: 2, activity: "2.1", style: "applied",
    source: "The Business Analysis Standard, 3.1",
    stem: "Your team has a long list of improvement ideas and limited capacity. Rather than spreading effort across all of them, you help the team concentrate on the few that matter most to the desired outcome. Which ability of an empowering mindset does this reflect?",
    options: [
      { id: "A", text: "Prioritizing focus" },
      { id: "B", text: "Uncovering value" },
      { id: "C", text: "Empathizing with stakeholders" },
      { id: "D", text: "Simplifying knowledge sharing" }
    ],
    answer: "A",
    explanation: "Concentrare l'impegno sulle poche iniziative che contano di più per l'outcome è la capacità di «prioritize focus», una di quelle che lo Standard associa a un mindset efficace. Uncovering value riguarda la scoperta del valore lungo il percorso verso gli outcome; l'empatia e la semplificazione della conoscenza sono capacità diverse."
  },

  // 2.2 Ways to Think About Business Analysis

  {
    id: "S2-05", domain: 2, activity: "2.2", style: "applied",
    source: "The Business Analysis Standard, 3.2",
    stem: "During a steering meeting, you are the only person to point out that the proposed timeline ignores a regulatory review the change will need. Which shared value are you demonstrating?",
    options: [
      { id: "A", text: "Courage" },
      { id: "B", text: "Respect" },
      { id: "C", text: "Curiosity" },
      { id: "D", text: "Improvement" }
    ],
    answer: "A",
    explanation: "Sollevare un problema scomodo davanti a tutti, quando nessun altro lo fa, esprime il valore condiviso del coraggio (courage). Respect, curiosity e improvement sono valori dell'elenco dello Standard, ma non descrivono questa situazione."
  },

  {
    id: "S2-06", domain: 2, activity: "2.2", style: "knowledge",
    source: "The Business Analysis Standard, 3.2",
    stem: "Which of the following is one of the shared values listed in The Business Analysis Standard?",
    options: [
      { id: "A", text: "Customer focus" },
      { id: "B", text: "Predictability" },
      { id: "C", text: "Standardization" },
      { id: "D", text: "Specialization" }
    ],
    answer: "A",
    explanation: "I valori condivisi dello Standard sono respect, courage, collaboration, ethics, curiosity, continuous learning, improvement, customer focus e value maximization. Predictability, standardization e specialization sono parole plausibili, ma non compaiono nell'elenco."
  },

  {
    id: "S2-07", domain: 2, activity: "2.2", style: "applied",
    source: "The Business Analysis Standard, 3.2",
    stem: "You are preparing the kickoff of a new initiative and want everyone to share the same picture of the outcome to be created. What does The Business Analysis Standard suggest for developing and sharing this information?",
    options: [
      { id: "A", text: "Applying the BACCM, guided by shared values" },
      { id: "B", text: "Issuing a detailed requirements template" },
      { id: "C", text: "Agreeing on a single modelling notation" },
      { id: "D", text: "Assigning a sponsor to approve each decision" }
    ],
    answer: "A",
    explanation: "Lo Standard spiega che applicare il BACCM aiuta a sviluppare e condividere informazioni sull'outcome da creare, e che questo lavoro è guidato da valori condivisi. Template, notazioni e approvazioni possono servire, ma non sono ciò che lo Standard indica per questo scopo."
  },

  // 2.3 Business Analysis Principles

  {
    id: "S2-08", domain: 2, activity: "2.3", style: "applied",
    source: "The Business Analysis Standard, 3.3 · Agile Extension, 2.6",
    stem: "Stakeholders keep interpreting a discount rule differently. You walk them through three concrete orders and show the expected discount for each. Which business analysis principle are you applying?",
    options: [
      { id: "A", text: "Get real using examples" },
      { id: "B", text: "Think as a customer" },
      { id: "C", text: "See the whole" },
      { id: "D", text: "Avoid waste" }
    ],
    answer: "A",
    explanation: "Usare esempi concreti per costruire una comprensione condivisa è il principio «get real using examples»; gli stessi esempi possono poi diventare criteri di accettazione e casi di test. Think as a customer parte dall'esperienza del cliente, see the whole dal quadro d'insieme, avoid waste dall'eliminazione delle attività inutili."
  },

  {
    id: "S2-09", domain: 2, activity: "2.3", style: "applied",
    source: "The Business Analysis Standard, 3.3 · Agile Extension, 2.6",
    stem: "A team asks you to automate one approval step. Before starting, you map how the step connects to upstream and downstream processes to understand why the change is needed. Which principle are you applying?",
    options: [
      { id: "A", text: "See the whole" },
      { id: "B", text: "Understand what is doable" },
      { id: "C", text: "Avoid waste" },
      { id: "D", text: "Get real using examples" }
    ],
    answer: "A",
    explanation: "Analizzare il bisogno nel contesto complessivo e capire perché il cambiamento è necessario è il principio «see the whole». Understand what is doable riguarda i vincoli entro cui si può consegnare; avoid waste l'eliminazione di attività senza valore; get real using examples l'uso di esempi concreti."
  },

  {
    id: "S2-10", domain: 2, activity: "2.3", style: "applied",
    source: "The Business Analysis Standard, 3.3 · Agile Extension, 2.6",
    stem: "A proposed feature needs data that the organization's current systems cannot provide for another year. You help stakeholders shape a version that can be delivered with the data available now. Which principle does this BEST reflect?",
    options: [
      { id: "A", text: "Understand what is doable" },
      { id: "B", text: "Think as a customer" },
      { id: "C", text: "See the whole" },
      { id: "D", text: "Stimulate collaboration and continuous improvement" }
    ],
    answer: "A",
    explanation: "Capire come consegnare entro i vincoli, compresi quelli dell'ambiente operativo, è il principio «understand what is doable». Gli altri principi esistono, ma non riguardano il confronto con ciò che è realizzabile oggi."
  },

  {
    id: "S2-11", domain: 2, activity: "2.3", style: "knowledge",
    source: "The Business Analysis Standard, 3.3",
    stem: "Where do the business analysis principles described in The Business Analysis Standard come from?",
    options: [
      { id: "A", text: "The Agile Extension to the BABOK Guide" },
      { id: "B", text: "The underlying competencies of the BABOK Guide" },
      { id: "C", text: "The IIBA Code of Ethical Conduct" },
      { id: "D", text: "The Business Analysis Competency Model" }
    ],
    answer: "A",
    explanation: "Lo Standard riprende i principi dall'Agile Extension to the BABOK Guide e li presenta come ingredienti critici di un mindset efficace. Le underlying competencies, il codice etico e il Competency Model sono altri capitoli o documenti IIBA."
  },

  // 2.4 Foundational Competencies

  {
    id: "S2-12", domain: 2, activity: "2.4", style: "applied",
    source: "The Business Analysis Standard, 3.4 · BABOK Guide, 9.2.5",
    stem: "You usually present findings with detailed slides, but your new sponsor prefers short conversations and quick sketches. You change your style for this sponsor's meetings. Which foundational competency are you demonstrating?",
    options: [
      { id: "A", text: "Adaptability" },
      { id: "B", text: "Facilitation" },
      { id: "C", text: "Systems thinking" },
      { id: "D", text: "Leadership and influencing" }
    ],
    answer: "A",
    explanation: "Adeguare il proprio stile di comportamento per aumentare l'efficacia è l'Adaptability, una delle cinque competenze fondazionali. Facilitation riguarda la conduzione di workshop e la gestione dei conflitti; systems thinking la comprensione olistica dell'impresa; leadership and influencing la costruzione del consenso."
  },

  {
    id: "S2-13", domain: 2, activity: "2.4", style: "applied",
    source: "The Business Analysis Standard, 3.4 · BABOK Guide, 9.5.2",
    stem: "Two teams favor different options. You recommend the one that best serves the shared objective, build consensus around it, and guide both teams toward the desired value. Which foundational competency does this BEST demonstrate?",
    options: [
      { id: "A", text: "Leadership and influencing" },
      { id: "B", text: "Facilitation" },
      { id: "C", text: "Problem solving" },
      { id: "D", text: "Negotiation and conflict resolution" }
    ],
    answer: "A",
    explanation: "Costruire consenso, raccomandare soluzioni e guidare gli stakeholder verso il valore desiderato è la definizione che lo Standard dà di Leadership and Influencing. La Facilitation comprende anche negoziazione e gestione dei conflitti, ma chiede di moderare il confronto restando neutrali, non di guidare il gruppo verso una soluzione; Negotiation and Conflict Resolution è una underlying competency del capitolo 9, non una delle cinque fondazionali; il problem solving punta alla causa radice dei problemi."
  },

  {
    id: "S2-14", domain: 2, activity: "2.4", style: "knowledge",
    source: "The Business Analysis Standard, 3.4",
    stem: "Which competency is one of the five foundational competencies in The Business Analysis Standard?",
    options: [
      { id: "A", text: "Systems thinking" },
      { id: "B", text: "Written communication" },
      { id: "C", text: "Industry knowledge" },
      { id: "D", text: "Business acumen" }
    ],
    answer: "A",
    explanation: "Le cinque competenze fondazionali sono adaptability, facilitation, leadership and influencing, problem solving e systems thinking. Written communication, industry knowledge e business acumen sono underlying competencies del capitolo 9 del BABOK, non fondazionali."
  },

  {
    id: "S2-15", domain: 2, activity: "2.4", style: "applied",
    source: "The Business Analysis Standard, 3.4 · BABOK Guide, 9.1.4",
    stem: "Users report that a monthly report is often wrong. Instead of correcting each report by hand, you trace the errors to an input field that accepts invalid dates and propose fixing that field. Which foundational competency are you applying?",
    options: [
      { id: "A", text: "Problem solving" },
      { id: "B", text: "Adaptability" },
      { id: "C", text: "Facilitation" },
      { id: "D", text: "Leadership and influencing" }
    ],
    answer: "A",
    explanation: "Lo Standard definisce problem solving come l'assicurarsi che il valore creato affronti la causa radice dei problemi: correggere il campo che accetta date non valide elimina la causa, mentre correggere i report a mano tratterebbe solo il sintomo."
  },

  /* ==========================================================================
     DOMINIO 3 — Implementing Business Analysis (6% · 3 domande su 50)
     ========================================================================== */

  // 3.1 Who Performs Business Analysis

  {
    id: "S3-01", domain: 3, activity: "3.1", style: "applied",
    source: "The Business Analysis Standard, 4.1",
    stem: "A marketing manager redesigns the lead-handling process, gathers input from the sales and service teams, and measures the results, but does not consider this business analysis. According to The Business Analysis Standard, how should this work be viewed?",
    options: [
      { id: "A", text: "As work that benefits from business analysis practices" },
      { id: "B", text: "As outside business analysis because of the job title" },
      { id: "C", text: "As business analysis only if a business analyst signs off" },
      { id: "D", text: "As project work that falls under project management" }
    ],
    answer: "A",
    explanation: "Secondo lo Standard trae beneficio dalla business analysis chiunque progetti o migliori processi, faciliti la collaborazione o abiliti il cambiamento, qualunque sia il suo ruolo. Il job title non decide se un lavoro è business analysis, e non serve la firma di un analista."
  },

  {
    id: "S3-02", domain: 3, activity: "3.1", style: "knowledge",
    source: "The Business Analysis Standard, 3.4 e 4.1",
    stem: "Which IIBA resource does The Business Analysis Standard point to for developing business analysis competencies?",
    options: [
      { id: "A", text: "The Business Analysis Competency Model" },
      { id: "B", text: "The ECBA Exam Blueprint" },
      { id: "C", text: "The Agile Extension to the BABOK Guide" },
      { id: "D", text: "The Guide to Business Data Analytics" }
    ],
    answer: "A",
    explanation: "Lo Standard indica il Business Analysis Competency Model come riferimento per sviluppare le competenze di business analysis, qualunque sia il ruolo ricoperto. L'Exam Blueprint descrive l'esame; l'Agile Extension e la guida sulla Business Data Analytics trattano altri temi."
  },

  // 3.2 Approaches to Business Analysis Work and Techniques

  {
    id: "S3-03", domain: 3, activity: "3.2", style: "applied",
    source: "The Business Analysis Standard, 4.2",
    stem: "Your team delivers a new mobile feature in two-week increments. Documentation is kept to what each increment needs, and priorities are revisited with stakeholders before every increment. Which approach is the team using?",
    options: [
      { id: "A", text: "Adaptive" },
      { id: "B", text: "Predictive" },
      { id: "C", text: "Hybrid" },
      { id: "D", text: "Sequential" }
    ],
    answer: "A",
    explanation: "Consegnare valore in piccoli incrementi prioritizzati, con documentazione just-enough e just-in-time e feedback continuo, è l'approccio adattivo. Il predittivo pianifica tutto in anticipo con documentazione formale; l'ibrido combina i due approcci in iniziative o parti diverse."
  },

  {
    id: "S3-04", domain: 3, activity: "3.2", style: "applied",
    source: "The Business Analysis Standard, 4.2 · BABOK Guide, 3.1",
    stem: "A payroll change must meet fixed legal requirements by a set date. The work is well understood, and auditors expect a complete scope statement and requirements baseline before development starts. Which approach is MOST appropriate?",
    options: [
      { id: "A", text: "Predictive" },
      { id: "B", text: "Adaptive" },
      { id: "C", text: "Hybrid" },
      { id: "D", text: "Exploratory" }
    ],
    answer: "A",
    explanation: "Lavoro ben definito, fortemente regolamentato e completabile in sequenza, con l'aspettativa di uno scope statement e di una baseline dei requisiti, è il caso tipico dell'approccio predittivo. L'adattivo conviene quando i bisogni sono incerti o emergono durante la costruzione."
  },

  {
    id: "S3-05", domain: 3, activity: "3.2", style: "knowledge",
    source: "The Business Analysis Standard, 4.3",
    stem: "Which technique is one of the five foundational techniques in The Business Analysis Standard?",
    options: [
      { id: "A", text: "Customer journey mapping" },
      { id: "B", text: "SWOT analysis" },
      { id: "C", text: "Data modelling" },
      { id: "D", text: "Root cause analysis" }
    ],
    answer: "A",
    explanation: "Le cinque tecniche fondazionali sono backlog management, customer journey mapping, data storytelling, process analysis e workshops/interviews. SWOT analysis, data modelling e root cause analysis fanno parte delle 20 tecniche valutate nell'ECBA, ma non delle fondazionali."
  },

  // 3.3 Understand Organizational Considerations

  {
    id: "S3-06", domain: 3, activity: "3.3", style: "applied",
    source: "The Business Analysis Standard, 4.6",
    stem: "Your company is hiring its first business analysis professionals. Leadership wants a central team to define standard practices, build templates, and coach other units before spreading the practices across the organization. Which delivery model BEST fits?",
    options: [
      { id: "A", text: "Center of Excellence" },
      { id: "B", text: "Community of Practice" },
      { id: "C", text: "Business Analysis as a Service" },
      { id: "D", text: "Dispersed across business units" }
    ],
    answer: "A",
    explanation: "Un'unità specializzata che definisce pratiche standard, le sostiene e poi le diffonde è un Center of Excellence. La Community of Practice è uno spazio collaborativo di condivisione, non un'unità che fissa standard; Business Analysis as a Service affida il lavoro a fornitori esterni; il modello disperso colloca gli analisti nelle unità senza un centro comune."
  },

  {
    id: "S3-07", domain: 3, activity: "3.3", style: "applied",
    source: "The Business Analysis Standard, 4.5.3",
    stem: "You are designing a public service portal. Early feedback comes only from younger, tech-savvy residents, and the solution is being shaped around their preferences. Which organizational consideration should you raise FIRST?",
    options: [
      { id: "A", text: "Inclusion and representation of all affected groups" },
      { id: "B", text: "Security integration for the portal's user accounts" },
      { id: "C", text: "Sustainability of the hosting infrastructure" },
      { id: "D", text: "The cost of collecting additional feedback" }
    ],
    answer: "A",
    explanation: "Se il feedback arriva solo da una parte dei residenti, la soluzione rischia di ignorare gli altri: lo Standard tratta inclusion and representation come motore di innovazione e crescita sostenibile, non solo come questione etica. Sicurezza e sostenibilità sono considerazioni organizzative reali, ma non rispondono al problema descritto."
  },

  {
    id: "S3-08", domain: 3, activity: "3.3", style: "knowledge",
    source: "The Business Analysis Standard, 4.5.1",
    stem: "According to The Business Analysis Standard, what is the business analysis professional's role in security integration?",
    options: [
      { id: "A", text: "Helping stakeholders work together to identify security risks" },
      { id: "B", text: "Designing the security architecture of the new solution" },
      { id: "C", text: "Approving every security control before it is implemented" },
      { id: "D", text: "Acting as the security subject matter expert for the team" }
    ],
    answer: "A",
    explanation: "Lo Standard precisa che il professionista non deve essere un esperto di sicurezza: con una solida comprensione dei principi, aiuta stakeholder di background diversi a collaborare e a identificare i rischi. Progettare l'architettura di sicurezza o approvare i controlli spetta ad altri ruoli."
  },

  // 3.4 Understand Requirements and Designs

  {
    id: "S3-09", domain: 3, activity: "3.4", style: "applied",
    source: "The Business Analysis Standard, 4.4.1",
    stem: "On an initiative that uses short iterations, a prototype shown to users reveals a need nobody had mentioned, and the team updates the related requirement. What does this illustrate about requirements and designs?",
    options: [
      { id: "A", text: "They are interdependent and refine each other in cycles" },
      { id: "B", text: "Designs should begin only after requirements are final" },
      { id: "C", text: "Requirements are replaced by designs once work starts" },
      { id: "D", text: "Changes to designs must never affect approved requirements" }
    ],
    answer: "A",
    explanation: "Requisiti e design sono interdipendenti e ciclici: i design rivelano intuizioni che migliorano i requisiti, e i requisiti che cambiano portano ad aggiornare i design. Svilupparli in sequenza rigida, o considerare i requisiti superati dai design, impedisce questo scambio nei due sensi."
  },

  {
    id: "S3-10", domain: 3, activity: "3.4", style: "applied",
    source: "The Business Analysis Standard, 4.4.2",
    stem: "A retailer is replacing its point-of-sale system. Store staff need two days of training, and historic sales data must be converted before go-live. How should these requirements be classified?",
    options: [
      { id: "A", text: "Transition requirements" },
      { id: "B", text: "Stakeholder requirements" },
      { id: "C", text: "Business requirements" },
      { id: "D", text: "Non-functional requirements" }
    ],
    answer: "A",
    explanation: "Formazione e conversione dei dati sono capacità necessarie per passare dallo stato attuale a quello futuro e non servono più a transizione completata: sono transition requirement, temporanei per definizione. I business requirement esprimono il perché del cambiamento; i non-functional le qualità della soluzione."
  },

  {
    id: "S3-11", domain: 3, activity: "3.4", style: "knowledge",
    source: "The Business Analysis Standard, 4.4",
    stem: "What distinguishes a requirement from a design?",
    options: [
      { id: "A", text: "Its purpose: a need versus a way to satisfy it" },
      { id: "B", text: "Its author: the business versus the IT team" },
      { id: "C", text: "Its format: written text versus a diagram" },
      { id: "D", text: "Its status: draft versus formally approved" }
    ],
    answer: "A",
    explanation: "Un requisito è una rappresentazione utilizzabile di un need, un design una rappresentazione utilizzabile di una solution: la differenza sta nello scopo. Né l'autore, né il formato, né lo stato di approvazione distinguono i due, e le stesse task e tecniche possono produrre entrambi."
  },

  /* ==========================================================================
     DOMINIO 4 — Change (10% · 5 domande su 50)
     ========================================================================== */

  // 4.1 Understand the factors that impact the work that you are doing

  {
    id: "S4-01", domain: 4, activity: "4.1", style: "applied",
    source: "BABOK Guide, 6.1",
    stem: "Before recommending any change to a hospital's discharge process, you study the current workflows, systems, and policies, and the reasons leadership believes a change is needed. Which task are you performing?",
    options: [
      { id: "A", text: "Analyze Current State" },
      { id: "B", text: "Define Future State" },
      { id: "C", text: "Define Change Strategy" },
      { id: "D", text: "Assess Risks" }
    ],
    answer: "A",
    explanation: "Capire perché l'impresa deve cambiare e studiare strutture, processi, tecnologia e policy attuali è Analyze Current State (6.1). Define Future State (6.2) descrive dove si vuole arrivare; Define Change Strategy (6.4) come arrivarci; Assess Risks (6.3) valuta le incertezze della transizione."
  },

  {
    id: "S4-02", domain: 4, activity: "4.1", style: "applied",
    source: "BABOK Guide, 8.4",
    stem: "A new expense tool works as designed, but managers keep approving expenses by email because that is how it has always been done. Which factor is MOST likely limiting the value of the change?",
    options: [
      { id: "A", text: "The enterprise culture, outside the solution" },
      { id: "B", text: "A defect in the workflow of the expense tool" },
      { id: "C", text: "The performance of the tool's database" },
      { id: "D", text: "An error in the requirements traceability" }
    ],
    answer: "A",
    explanation: "Lo strumento funziona: il limite sta fuori dalla soluzione, nella cultura dell'impresa, cioè nelle convinzioni e nelle abitudini condivise che guidano le azioni. È il campo di Assess Enterprise Limitations (8.4); difetti o prestazioni del sistema sarebbero invece limiti interni alla soluzione (Assess Solution Limitations, 8.3)."
  },

  {
    id: "S4-03", domain: 4, activity: "4.1", style: "knowledge",
    source: "BABOK Guide, 6.1",
    stem: "Which of the following usually triggers the evaluation of a business need?",
    options: [
      { id: "A", text: "A loss of revenue or a new market opportunity" },
      { id: "B", text: "The completion of the detailed requirements document" },
      { id: "C", text: "The selection of a new software vendor" },
      { id: "D", text: "The approval of the project schedule" }
    ],
    answer: "A",
    explanation: "I business need sono problemi e opportunità di importanza strategica: un reclamo, una perdita di ricavi o una nuova opportunità di mercato ne fanno partire la valutazione. Documenti dei requisiti, scelta dei fornitori e piani di progetto arrivano dopo, quando il bisogno è già chiaro."
  },

  // 4.2 Analyze the impact of proposed changes

  {
    id: "S4-04", domain: 4, activity: "4.2", style: "applied",
    source: "BABOK Guide, 3.3",
    stem: "At the start of an ERP rollout, you define who can approve requirement changes, how change requests will be submitted and assessed, and how priorities will be decided. Which task are you performing?",
    options: [
      { id: "A", text: "Plan Business Analysis Governance" },
      { id: "B", text: "Plan Business Analysis Approach" },
      { id: "C", text: "Plan Stakeholder Engagement" },
      { id: "D", text: "Plan Business Analysis Information Management" }
    ],
    answer: "A",
    explanation: "Definire come si prendono le decisioni, cioè approvazioni, processo di change control e criteri di prioritizzazione, è Plan Business Analysis Governance (3.3). Plan Business Analysis Approach (3.1) sceglie metodo, attività e deliverable; Plan Business Analysis Information Management (3.4) stabilisce come conservare e rendere accessibili le informazioni."
  },

  {
    id: "S4-05", domain: 4, activity: "4.2", style: "applied",
    source: "BABOK Guide, 5.4 · task card IIBA",
    stem: "A stakeholder asks to add a second currency to an invoicing system already in development. Before anyone agrees, you evaluate the effect on cost, schedule, related requirements, and value. Which task are you performing?",
    options: [
      { id: "A", text: "Assess Requirement and Design Changes" },
      { id: "B", text: "Approve Requirements and Designs" },
      { id: "C", text: "Prioritize Requirements and Designs" },
      { id: "D", text: "Maintain Requirements and Designs" }
    ],
    answer: "A",
    explanation: "Valutare le implicazioni di una modifica proposta, su costi, tempi, requisiti collegati e valore, è Assess Requirement and Design Changes (5.4); nel BABOK v3 lo stesso task si chiama Assess Requirements Changes. Approve ottiene l'accordo, Prioritize ordina per importanza, Maintain tiene requisiti e design accurati nel tempo."
  },

  {
    id: "S4-06", domain: 4, activity: "4.2", style: "applied", cluster: "requirements-repository",
    source: "BABOK Guide, 3.4",
    stem: "Your stakeholders work in three countries and must be able to see the latest approved requirements at any time. During planning, you decide where requirements will be stored, who can access them, and at what level of detail. Which task does this describe?",
    options: [
      { id: "A", text: "Plan Business Analysis Information Management" },
      { id: "B", text: "Communicate Business Analysis Information" },
      { id: "C", text: "Manage Stakeholder Collaboration" },
      { id: "D", text: "Plan Stakeholder Engagement" }
    ],
    answer: "A",
    explanation: "Decidere dove e come si conservano le informazioni, chi vi accede e con quale livello di dettaglio è Plan Business Analysis Information Management (3.4); per stakeholder distribuiti la risposta tipica è un repository con accesso condiviso. Communicate Business Analysis Information (4.4) riguarda la trasmissione delle informazioni, non la loro conservazione."
  },

  // 4.3 Support the implementation of changes

  {
    id: "S4-07", domain: 4, activity: "4.3", style: "applied",
    source: "BABOK Guide, 5.1 · task card IIBA",
    stem: "During implementation, the vendor announces that one data interface will be delayed. You need to identify quickly which requirements, designs, and test cases are affected. What will help you MOST?",
    options: [
      { id: "A", text: "The traceability between requirements and designs" },
      { id: "B", text: "The stakeholder list with each person's influence" },
      { id: "C", text: "The original business case of the initiative" },
      { id: "D", text: "The minutes of the last steering committee" }
    ],
    answer: "A",
    explanation: "La tracciabilità collega requisiti, design e altri elementi fra loro: Trace Requirements and Designs (5.1) permette di vedere subito che cosa tocca un ritardo o una modifica, cioè di analizzarne l'impatto. Elenco degli stakeholder, business case e verbali non legano i singoli elementi tra loro."
  },

  {
    id: "S4-08", domain: 4, activity: "4.3", style: "applied",
    source: "BABOK Guide, 4.1",
    stem: "While configuring a new booking system, the team discovers that nobody has defined how cancellations should be refunded. What should you do NEXT?",
    options: [
      { id: "A", text: "Plan focused elicitation with the people who own refunds" },
      { id: "B", text: "Let the developers choose the refund logic they find simplest" },
      { id: "C", text: "Copy the refund rules published on a competitor's website" },
      { id: "D", text: "Postpone the topic until after the system goes live" }
    ],
    answer: "A",
    explanation: "Quando l'implementazione fa emergere informazioni mancanti, si organizza una nuova elicitation con chi ne ha la responsabilità (Prepare for Elicitation, 4.1) invece di procedere per ipotesi. Lasciare la scelta agli sviluppatori o copiare un concorrente introduce regole senza fondamento; rinviare porta in produzione una lacuna nota."
  },

  // 4.4 Enable change through straightforward initiatives

  {
    id: "S4-09", domain: 4, activity: "4.4", style: "applied",
    source: "Syllabus Map 4.4 · BABOK Guide, 8.5",
    stem: "You notice that a monthly report requires copying the same figures into two spreadsheets. Your team lead encourages small improvements within the existing guidelines. What is the BEST way to proceed?",
    options: [
      { id: "A", text: "Propose removing the duplicate step and help implement it" },
      { id: "B", text: "Redesign the whole reporting process on your own initiative" },
      { id: "C", text: "Wait until a formal project is launched for reporting" },
      { id: "D", text: "Keep both spreadsheets to avoid any risk from the change" }
    ],
    answer: "A",
    explanation: "L'activity 4.4 chiede di suggerire miglioramenti semplici e di aiutare a realizzarli entro linee guida chiare: eliminare un passaggio duplicato è proprio questo, e rispetta anche il principio avoid waste. Riprogettare tutto da soli eccede il mandato; aspettare un progetto o non cambiare nulla rinuncia al valore."
  },

  {
    id: "S4-10", domain: 4, activity: "4.4", style: "knowledge",
    source: "BABOK Guide, 10.34",
    stem: "What is the main purpose of process analysis?",
    options: [
      { id: "A", text: "To evaluate a process for efficiency and improvement" },
      { id: "B", text: "To draw a standardized diagram of each step in a process" },
      { id: "C", text: "To list the roles and reporting lines of a department" },
      { id: "D", text: "To set the boundaries of the solution under analysis" }
    ],
    answer: "A",
    explanation: "Process Analysis (10.34) valuta un processo per efficienza ed efficacia e individua le opportunità di cambiamento. Il diagramma standardizzato è Process Modelling (10.35), che descrive, mentre l'analisi valuta. Ruoli e linee di riporto sono Organizational Modelling (10.32), i confini Scope Modelling (10.41)."
  },

  /* ==========================================================================
     DOMINIO 5 — Need (10% · 5 domande su 50)
     ========================================================================== */

  // 5.1 Elicit needs from stakeholders

  {
    id: "S5-01", domain: 5, activity: "5.1", style: "applied",
    source: "BABOK Guide, 4.2",
    stem: "Your manager asks you to meet warehouse supervisors to learn how they handle returns today and what frustrates them. Which task does this BEST correspond to?",
    options: [
      { id: "A", text: "Conduct Elicitation" },
      { id: "B", text: "Confirm Elicitation Results" },
      { id: "C", text: "Plan Stakeholder Engagement" },
      { id: "D", text: "Communicate Business Analysis Information" }
    ],
    answer: "A",
    explanation: "Incontrare gli stakeholder per ricavare informazioni sui loro bisogni è Conduct Elicitation (4.2). Confirm Elicitation Results (4.3) verifica dopo l'accuratezza di quanto raccolto; Plan Stakeholder Engagement (3.2) identifica e analizza gli stakeholder; Communicate Business Analysis Information (4.4) trasmette informazioni già elaborate."
  },

  {
    id: "S5-02", domain: 5, activity: "5.1", style: "applied", cluster: "elicitation-experiments",
    source: "BABOK Guide, 4.2 · Syllabus Map 5.1",
    stem: "Nobody in the organization knows whether customers would use a voice-ordering feature, and there is no historical data to study. Which type of elicitation is MOST appropriate?",
    options: [
      { id: "A", text: "Experiments, such as a prototype or proof of concept" },
      { id: "B", text: "Research, such as analyzing existing documents and data" },
      { id: "C", text: "Collaborative, such as a workshop with stakeholders" },
      { id: "D", text: "Observation of how staff take orders today" }
    ],
    answer: "A",
    explanation: "Quando un'informazione non è nota a nessuno e non si può ricavare da documenti o dati storici, serve un esperimento: un prototipo o una proof of concept. La ricerca studia fonti esistenti, l'elicitation collaborativa si basa su esperienza e giudizio degli stakeholder; nessuna delle due produce dati che ancora non esistono."
  },

  {
    id: "S5-03", domain: 5, activity: "5.1", style: "applied",
    source: "BABOK Guide, 10.25",
    stem: "A department head has been skeptical of past initiatives and rarely speaks in group sessions. You need both information and trust. Which technique is MOST useful to start with?",
    options: [
      { id: "A", text: "One-on-one interviews" },
      { id: "B", text: "A large requirements workshop" },
      { id: "C", text: "A survey sent to the whole department" },
      { id: "D", text: "Document analysis of past projects" }
    ],
    answer: "A",
    explanation: "Le interviste (Interviews, 10.25) servono a ricavare informazioni e, insieme, a costruire relazioni e fiducia: con uno stakeholder scettico e silenzioso nei gruppi, un incontro individuale è il punto di partenza migliore. Un workshop affollato o un questionario non creano rapporto; l'analisi dei documenti non coinvolge affatto la persona."
  },

  // 5.2 Capture and refine the needs elicited from stakeholders

  {
    id: "S5-04", domain: 5, activity: "5.2", style: "applied",
    source: "BABOK Guide, 7.1",
    stem: "After an interview, your notes say that the system must handle 'large files', and the developers ask what 'large' means. What should you do?",
    options: [
      { id: "A", text: "Work with the stakeholder to define a measurable size" },
      { id: "B", text: "Set a file size limit that seems reasonable to you" },
      { id: "C", text: "Ask the developers to choose a limit they can support" },
      { id: "D", text: "Remove the requirement until someone complains" }
    ],
    answer: "A",
    explanation: "Un requisito ambiguo si chiarisce con lo stakeholder che lo ha espresso, trasformandolo in un criterio misurabile: è il lavoro di raffinamento di Specify and Model Requirements and Designs (7.1). Fissare il limite da soli o delegarlo agli sviluppatori sostituisce il bisogno con un'ipotesi; eliminare il requisito fa perdere il bisogno."
  },

  {
    id: "S5-05", domain: 5, activity: "5.2", style: "knowledge",
    source: "BABOK Guide, 7.2",
    stem: "Which question does verifying requirements and designs answer?",
    options: [
      { id: "A", text: "Are they well written and of good quality?" },
      { id: "B", text: "Do they support the business objectives?" },
      { id: "C", text: "Did we understand what stakeholders told us?" },
      { id: "D", text: "Have they been approved by the sponsor?" }
    ],
    answer: "A",
    explanation: "Verify Requirements and Designs (7.2) controlla la qualità: requisiti atomici, completi, coerenti, concisi, fattibili, non ambigui, verificabili, prioritizzati e comprensibili. Validate Requirements and Designs (7.3) chiede se servono agli obiettivi di business; Confirm Elicitation Results (4.3) se si è capito bene; l'approvazione è un altro task."
  },

  // 5.3 Analyze needs to ensure they are feasible and align with business outcomes

  {
    id: "S5-06", domain: 5, activity: "5.3", style: "applied",
    source: "Syllabus Map 5.3 · BABOK Guide, 4.3",
    stem: "While analyzing needs for a scheduling tool, you find that the sales team's request for same-day bookings conflicts with the operations team's goal of fixed weekly schedules. What should you do?",
    options: [
      { id: "A", text: "Document the conflict and raise it for stakeholder review" },
      { id: "B", text: "Decide in favor of the team with the stronger argument" },
      { id: "C", text: "Remove both requests to avoid further disagreement" },
      { id: "D", text: "Implement both and let the users pick which one to follow" }
    ],
    answer: "A",
    explanation: "A livello ECBA l'attesa è precisa: confrontare i bisogni con gli outcome e segnalare i conflitti perché gli stakeholder li rivedano, non decidere da soli né eliminare le richieste. Implementarle entrambe lascerebbe il conflitto irrisolto dentro la soluzione."
  },

  {
    id: "S5-07", domain: 5, activity: "5.3", style: "applied",
    source: "BABOK Guide, 7.3",
    stem: "A stakeholder insists on a dashboard that tracks forty metrics, none of which relate to the initiative's goal of reducing delivery delays. What should you do NEXT?",
    options: [
      { id: "A", text: "Review the request against the business objectives" },
      { id: "B", text: "Add the dashboard, since the stakeholder considers it important" },
      { id: "C", text: "Reduce the dashboard to the ten metrics that are easiest to build" },
      { id: "D", text: "Ask the developers whether the dashboard is technically feasible" }
    ],
    answer: "A",
    explanation: "Validate Requirements and Designs (7.3) verifica che i requisiti siano allineati ai business requirement e portino il valore atteso: una richiesta che non contribuisce all'obiettivo va riesaminata con lo stakeholder alla luce di quell'obiettivo. Aggiungerla, ridurla a caso o chiederne la fattibilità salta il problema del valore."
  },

  {
    id: "S5-08", domain: 5, activity: "5.3", style: "applied",
    source: "BABOK Guide, 7.3",
    stem: "Your team is planning a subscription service on the assumption that existing customers will switch from one-off purchases. No data supports this yet. What should you do with this assumption?",
    options: [
      { id: "A", text: "Make it explicit so the associated risk can be managed" },
      { id: "B", text: "Treat it as a requirement and design around it" },
      { id: "C", text: "Remove it, since unproven ideas should not be recorded" },
      { id: "D", text: "Keep it informal to avoid worrying the sponsor" }
    ],
    answer: "A",
    explanation: "Validate Requirements and Designs (7.3) comprende l'individuazione delle assunzioni: quando la risposta dei clienti è solo presunta, va resa esplicita perché il rischio collegato possa essere gestito. Trasformarla in requisito, cancellarla o tenerla nascosta impedisce di gestire quel rischio."
  },

  // 5.4 Prioritize needs based on their business value and urgency

  {
    id: "S5-09", domain: 5, activity: "5.4", style: "applied",
    source: "BABOK Guide, 5.3",
    stem: "Two requirements compete for the next release. One adds a popular report; the other implements a privacy rule that, if missed, will expose the company to legal fines. Which prioritization factor favors the second requirement?",
    options: [
      { id: "A", text: "Penalty" },
      { id: "B", text: "Benefit" },
      { id: "C", text: "Stability" },
      { id: "D", text: "Dependencies" }
    ],
    answer: "A",
    explanation: "Penalty misura le conseguenze di non implementare un requisito, compresi gli obblighi normativi, che possono prevalere sugli altri interessi degli stakeholder. Benefit è il vantaggio portato dal requisito; stability la probabilità che cambi ancora; dependencies i legami con altri requisiti."
  },

  {
    id: "S5-10", domain: 5, activity: "5.4", style: "applied",
    source: "BABOK Guide, 5.3",
    stem: "The most valuable feature of a new app depends on a sensor integration that may not be technically possible. How could you prioritize this feature?",
    options: [
      { id: "A", text: "Early, to learn about its feasibility before spending more" },
      { id: "B", text: "Last, since the most difficult work should always come last" },
      { id: "C", text: "Not at all, since uncertain features should be dropped" },
      { id: "D", text: "By the order in which the requests were originally made" }
    ],
    answer: "A",
    explanation: "Fra i fattori di prioritizzazione c'è il rischio: se esiste il dubbio che la soluzione non sia tecnicamente fattibile, il requisito più difficile può essere portato in cima per limitare le risorse spese prima di scoprirlo. L'ordine delle richieste non è un criterio di prioritizzazione."
  },

  {
    id: "S5-11", domain: 5, activity: "5.4", style: "knowledge",
    source: "BABOK Guide, 5.3",
    stem: "Who should agree on the basis for prioritizing requirements and designs?",
    options: [
      { id: "A", text: "The relevant stakeholders, as a business decision" },
      { id: "B", text: "The business analyst, as a technical decision" },
      { id: "C", text: "The development team, based on the effort alone" },
      { id: "D", text: "The project manager, based on the project schedule" }
    ],
    answer: "A",
    explanation: "La base della prioritizzazione si concorda con gli stakeholder rilevanti: è una decisione di business, che il professionista facilita ma non prende da solo. Sforzo e calendario sono fattori da considerare, non il criterio unico."
  },

  /* ==========================================================================
     DOMINIO 6 — Solution (10% · 5 domande su 50)
     ========================================================================== */

  // 6.1 Participate in validating solutions to ensure they meet the need

  {
    id: "S6-01", domain: 6, activity: "6.1", style: "applied",
    source: "BABOK Guide, 7.3",
    stem: "The future state promises faster claim processing, but no one has said how it will be measured. You propose recording today's average processing time and agreeing on a target value. What are you defining?",
    options: [
      { id: "A", text: "Measurable evaluation criteria: a baseline and a target" },
      { id: "B", text: "Transition requirements for moving to the new system" },
      { id: "C", text: "Acceptance tests for each function of the solution" },
      { id: "D", text: "Stakeholder requirements for the claims department" }
    ],
    answer: "A",
    explanation: "Dentro Validate Requirements and Designs (7.3) si definiscono criteri di valutazione misurabili: una metrica di baseline presa dallo stato attuale e una metrica target che rappresenta il raggiungimento dell'obiettivo. Senza di essi il beneficio promesso non si può verificare."
  },

  {
    id: "S6-02", domain: 6, activity: "6.1", style: "applied",
    source: "Syllabus Map 6.1 · BABOK Guide, 7.3",
    stem: "During a pilot, users show you that the new ordering screen takes longer than the old one for repeat orders. What should you do FIRST?",
    options: [
      { id: "A", text: "Record the finding and review it with the implementation team" },
      { id: "B", text: "Stop the pilot until the screen has been completely redesigned" },
      { id: "C", text: "Escalate the problem to senior management straight away" },
      { id: "D", text: "Ignore it, since the screen meets the approved requirements" }
    ],
    answer: "A",
    explanation: "L'activity 6.1 chiede di partecipare alla validazione della soluzione e di registrarne i risultati: documentare il riscontro e discuterlo con il team di implementazione dà trasparenza e prepara la decisione. Fermare tutto o scalare subito è sproporzionato; ignorarlo dimentica che la validazione misura il valore, non solo la conformità."
  },

  {
    id: "S6-03", domain: 6, activity: "6.1", style: "knowledge",
    source: "BABOK Guide, 8.1",
    stem: "Which of the following is a qualitative measure of solution performance?",
    options: [
      { id: "A", text: "Users' perceptions of how easy the system is to use" },
      { id: "B", text: "The average time needed to process one customer order" },
      { id: "C", text: "The number of transactions completed per day" },
      { id: "D", text: "The percentage of invoices that are paid on time" }
    ],
    answer: "A",
    explanation: "Le misure qualitative sono soggettive: atteggiamenti, percezioni e risposte di clienti e utenti su quanto la soluzione soddisfa il bisogno. Tempi medi, numero di transazioni e percentuali sono misure quantitative."
  },

  // 6.2 Develop recommendations for potential solutions to business problems

  {
    id: "S6-04", domain: 6, activity: "6.2", style: "applied",
    source: "BABOK Guide, 7.5 e 7.6",
    stem: "You have elicited requirements for a new staff-scheduling capability and identified three possible ways to deliver it. What should you do NEXT to support a recommendation?",
    options: [
      { id: "A", text: "Estimate the potential value of each option" },
      { id: "B", text: "Ask the sponsor to pick the option they prefer" },
      { id: "C", text: "Choose the option with the lowest initial cost" },
      { id: "D", text: "Start building the option the team knows best" }
    ],
    answer: "A",
    explanation: "Dopo aver definito le opzioni di design (Define Design Options, 7.5) si stima il valore potenziale di ciascuna per stabilire quale sia la più appropriata (Analyze Potential Value and Recommend Solution, 7.6). La preferenza dello sponsor, il costo iniziale più basso o la familiarità del team non sostituiscono l'analisi del valore."
  },

  {
    id: "S6-05", domain: 6, activity: "6.2", style: "applied",
    source: "BABOK Guide, 8.5",
    stem: "Your analysis shows that changing a stable internal tool would cost far more than the small benefit it could add, and the change carries some risk. Which recommendation is valid?",
    options: [
      { id: "A", text: "Do nothing, since effort and risk outweigh the value" },
      { id: "B", text: "Replace the tool, since every tool should be modernized" },
      { id: "C", text: "Add features until the benefits match the costs" },
      { id: "D", text: "Retire the tool, since its value has been fully used" }
    ],
    answer: "A",
    explanation: "Recommend Actions to Increase Solution Value (8.5) prevede anche la raccomandazione di non fare nulla, quando il valore del cambiamento è basso rispetto allo sforzo o i rischi superano i benefici. Sostituire o ritirare lo strumento ignora che funziona e porta ancora valore; aggiungere funzionalità aumenterebbe soltanto i costi."
  },

  {
    id: "S6-06", domain: 6, activity: "6.2", style: "applied",
    source: "BABOK Guide, 10.38",
    stem: "While comparing two vendor solutions, you learn that the cheaper vendor has never delivered in your industry. How should you handle this information?",
    options: [
      { id: "A", text: "As a risk to the value of that option, to be analyzed" },
      { id: "B", text: "As irrelevant, since the price difference is what matters" },
      { id: "C", text: "As a reason to exclude the vendor without any further review" },
      { id: "D", text: "As a constraint to record after the vendor is selected" }
    ],
    answer: "A",
    explanation: "Risk Analysis and Management (10.38) identifica le aree di incertezza che potrebbero influire negativamente sul valore, le analizza e sviluppa modi per gestirle. L'inesperienza del fornitore è proprio un'incertezza di questo tipo: va valutata, non ignorata né trasformata subito in un'esclusione."
  },

  // 6.3 Implement the scope of solutions to business problems

  {
    id: "S6-07", domain: 6, activity: "6.3", style: "applied",
    source: "BABOK Guide, 6.4 · Syllabus Map 6.3",
    stem: "Halfway through an initiative, stakeholders discover that a planned integration is no longer needed, while a reporting capability now is. How should the solution scope be treated?",
    options: [
      { id: "A", text: "Revisited, since scope can evolve as information emerges" },
      { id: "B", text: "Left unchanged, since scope is fixed once it is approved" },
      { id: "C", text: "Moved to a new initiative with its own separate scope" },
      { id: "D", text: "Ignored until the current scope has been fully delivered" }
    ],
    answer: "A",
    explanation: "Il solution scope definisce i confini della soluzione e può evolvere durante l'iniziativa man mano che emergono nuove informazioni. Considerarlo immutabile dopo l'approvazione, o rinviare ogni aggiornamento, porta a consegnare capacità che non servono più."
  },

  {
    id: "S6-08", domain: 6, activity: "6.3", style: "knowledge",
    source: "BABOK Guide, 6.4",
    stem: "What can a description of the solution scope include to improve clarity?",
    options: [
      { id: "A", text: "Components that are explicitly out of scope" },
      { id: "B", text: "The detailed design of every user interface" },
      { id: "C", text: "The names of the developers assigned to each part" },
      { id: "D", text: "The final test results of the whole solution" }
    ],
    answer: "A",
    explanation: "La descrizione del solution scope può comprendere anche i componenti esplicitamente esclusi, per chiarezza: dire che cosa non fa parte della soluzione evita aspettative sbagliate. Design di dettaglio, nomi degli sviluppatori e risultati dei test non definiscono i confini della soluzione."
  },

  // 6.4 Support the design of business solutions

  {
    id: "S6-09", domain: 6, activity: "6.4", style: "applied",
    source: "BABOK Guide, 10.48",
    stem: "A team writes many small user stories, and new members struggle to see how the stories fit into the customer's end-to-end journey. What would help MOST?",
    options: [
      { id: "A", text: "A visual model that shows how the stories connect" },
      { id: "B", text: "More detailed acceptance criteria on each story" },
      { id: "C", text: "A rule that every story must stay under ten words" },
      { id: "D", text: "Archiving completed stories as permanent documentation" }
    ],
    answer: "A",
    explanation: "Le User Stories (10.48) sono dichiarazioni brevi pensate per consegnare valore in piccoli incrementi, non per conservare conoscenza nel tempo né per dare il quadro d'insieme. Un modello visivo che mostri come si collegano restituisce la visione complessiva; criteri più dettagliati o archivi di storie non la offrono."
  },

  {
    id: "S6-10", domain: 6, activity: "6.4", style: "applied",
    source: "BABOK Guide, 10.15",
    stem: "Stakeholders disagree about what a customer is: billing counts accounts, while sales counts individual contacts. Which model would BEST clarify the issue?",
    options: [
      { id: "A", text: "A data model of entities and their relationships" },
      { id: "B", text: "A process model of the sales workflow" },
      { id: "C", text: "An organizational model of both departments" },
      { id: "D", text: "A scope model of the reporting system" }
    ],
    answer: "A",
    explanation: "Il Data Modelling (10.15) descrive entità, attributi e relazioni e fornisce una semantica condivisa: è lo strumento per chiarire che cosa significa «cliente» per i diversi reparti. Il modello di processo descrive le attività, quello organizzativo ruoli e riporti, lo scope model i confini."
  },

  {
    id: "S6-11", domain: 6, activity: "6.4", style: "knowledge",
    source: "BABOK Guide, 7.4",
    stem: "What is the purpose of defining a requirements architecture?",
    options: [
      { id: "A", text: "To ensure requirements collectively support the objectives" },
      { id: "B", text: "To choose the technology platform for the whole solution" },
      { id: "C", text: "To assign each requirement to a delivery team" },
      { id: "D", text: "To store requirements in a central repository" }
    ],
    answer: "A",
    explanation: "Define Requirements Architecture (7.4) assicura che i requisiti, nel loro insieme, si sostengano a vicenda e raggiungano pienamente gli obiettivi. Scegliere la piattaforma è una decisione di design; assegnare i requisiti ai team e conservarli in un repository sono attività di gestione."
  },

  /* ==========================================================================
     DOMINIO 7 — Stakeholder (10% · 5 domande su 50)
     ========================================================================== */

  // 7.1 Communicate with stakeholders throughout the initiative

  {
    id: "S7-01", domain: 7, activity: "7.1", style: "applied",
    source: "BABOK Guide, 4.4",
    stem: "The finance team needs a one-page summary of the agreed requirements, while the developers need the full detail with models. Which task covers preparing and delivering the information in these different forms?",
    options: [
      { id: "A", text: "Communicate Business Analysis Information" },
      { id: "B", text: "Plan Business Analysis Information Management" },
      { id: "C", text: "Manage Stakeholder Collaboration" },
      { id: "D", text: "Confirm Elicitation Results" }
    ],
    answer: "A",
    explanation: "Communicate Business Analysis Information (4.4) garantisce una comprensione condivisa trasmettendo le informazioni nel formato e nel livello di dettaglio adatti a ciascun destinatario. Plan Business Analysis Information Management (3.4) decide come conservarle e renderle accessibili; Manage Stakeholder Collaboration (4.5) cura coinvolgimento e impegno."
  },

  {
    id: "S7-02", domain: 7, activity: "7.1", style: "applied",
    source: "BABOK Guide, 4.4",
    stem: "You emailed a detailed requirements document to a group of store managers, but their questions show they have not understood the main changes. What should you do?",
    options: [
      { id: "A", text: "Change the format, for example a short walkthrough" },
      { id: "B", text: "Send the same document again and ask them to read it" },
      { id: "C", text: "Consider it complete, since every manager received it" },
      { id: "D", text: "Ask their regional director to explain it to them" }
    ],
    answer: "A",
    explanation: "Comunicare non significa spingere informazioni e presumere che siano state capite: se i destinatari non comprendono, il professionista cambia il modo di trasmetterle, anche usando più forme per la stessa informazione. Rimandare il documento o delegare a un dirigente non risolve il problema."
  },

  {
    id: "S7-03", domain: 7, activity: "7.1", style: "knowledge",
    source: "BABOK Guide, 4.4",
    stem: "Which statement about communicating business analysis information is accurate?",
    options: [
      { id: "A", text: "It is bi-directional and repeated throughout the initiative" },
      { id: "B", text: "It happens once, when the requirements are approved" },
      { id: "C", text: "It is limited to formal documents sent to the sponsor" },
      { id: "D", text: "It is the responsibility of the project manager on their own" }
    ],
    answer: "A",
    explanation: "La comunicazione delle informazioni di business analysis è bidirezionale e iterativa: si ripete lungo tutta l'iniziativa man mano che le informazioni diventano disponibili, con contenuti e formati adatti ai destinatari. Non è un evento unico, non riguarda solo lo sponsor e non è compito esclusivo del project manager."
  },

  // 7.2 Identify stakeholders for your initiatives

  {
    id: "S7-04", domain: 7, activity: "7.2", style: "applied",
    source: "BABOK Guide, 2.4 · 3.2",
    stem: "During stakeholder analysis, you identify the help desk staff who will handle password resets and day-to-day issues once the new portal is live. Which stakeholder role do they represent?",
    options: [
      { id: "A", text: "Operational support" },
      { id: "B", text: "End user" },
      { id: "C", text: "Implementation subject matter expert" },
      { id: "D", text: "Tester" }
    ],
    answer: "A",
    explanation: "Chi gestisce e mantiene il sistema giorno per giorno, come l'help desk, ricopre il ruolo di operational support. L'end user interagisce direttamente con la soluzione per svolgere il proprio lavoro; l'implementation SME ha competenze specialistiche per costruirla; il tester verifica che soddisfi i requisiti."
  },

  {
    id: "S7-05", domain: 7, activity: "7.2", style: "knowledge",
    source: "BABOK Guide, 2.4",
    stem: "Which stakeholder role initiates the effort, authorizes the work, and controls the budget and scope of an initiative?",
    options: [
      { id: "A", text: "Sponsor" },
      { id: "B", text: "Project manager" },
      { id: "C", text: "Domain subject matter expert" },
      { id: "D", text: "Customer" }
    ],
    answer: "A",
    explanation: "Lo sponsor avvia lo sforzo, autorizza il lavoro e controlla budget e scope. Il project manager gestisce il lavoro per consegnare la soluzione bilanciando i vincoli; il domain SME porta conoscenza approfondita del tema; il customer usa prodotti o servizi dell'impresa."
  },

  {
    id: "S7-06", domain: 7, activity: "7.2", style: "applied",
    source: "BABOK Guide, 3.2",
    stem: "Three months into a project, a new compliance officer joins and raises concerns that no one had considered. What does this situation suggest about stakeholder analysis?",
    options: [
      { id: "A", text: "It should be revisited throughout the initiative" },
      { id: "B", text: "It was done correctly and needs no further update" },
      { id: "C", text: "It should exclude people who join after kickoff" },
      { id: "D", text: "It is the compliance officer's job to update it" }
    ],
    answer: "A",
    explanation: "Plan Stakeholder Engagement (3.2) si svolge più volte, non una sola: nuovi stakeholder possono emergere in qualunque momento, e quelli scoperti tardi costringono a rivedere il lavoro già fatto. Escludere chi arriva dopo l'avvio farebbe perdere bisogni critici."
  },

  // 7.3 Manage collaboration and relationships with stakeholders

  {
    id: "S7-07", domain: 7, activity: "7.3", style: "applied",
    source: "BABOK Guide, 10.10",
    stem: "In a workshop, participants keep repeating the same well-known opinions, and the quieter members say little. You introduce a collaborative game. What is the main benefit you expect?",
    options: [
      { id: "A", text: "Insights that might not emerge in normal discussion" },
      { id: "B", text: "A faster formal approval of all the requirements" },
      { id: "C", text: "A ranking of participants by their contribution" },
      { id: "D", text: "Fewer participants needed in future sessions" }
    ],
    answer: "A",
    explanation: "I Collaborative Games (10.10) aiutano i partecipanti a costruire una comprensione comune e a esplorare conoscenze in modi che non emergerebbero nelle normali interazioni, coinvolgendo anche chi di solito resta in silenzio. Non servono ad approvare requisiti né a stilare classifiche dei partecipanti."
  },

  {
    id: "S7-08", domain: 7, activity: "7.3", style: "applied",
    source: "BABOK Guide, 10.50 · 9.5.1",
    stem: "During a workshop, two stakeholders start arguing about who caused last year's system failure, and the session drifts off topic. As the facilitator, what should you do?",
    options: [
      { id: "A", text: "Refocus the group on the session's agreed objective" },
      { id: "B", text: "Let them argue until one of them concedes the point" },
      { id: "C", text: "End the workshop and reschedule it without them" },
      { id: "D", text: "Take a side so that the dispute is settled quickly" }
    ],
    answer: "A",
    explanation: "Il facilitatore è una terza parte neutrale che interviene quando serve: riportare il gruppo sull'obiettivo concordato del workshop (Workshops, 10.50) protegge il tempo di tutti senza escludere nessuno. Lasciar proseguire la lite, chiudere la sessione o schierarsi compromettono la collaborazione."
  },

  // 7.4 Analyze the motivations and expectations of stakeholders

  {
    id: "S7-09", domain: 7, activity: "7.4", style: "applied",
    source: "BABOK Guide, 3.2",
    stem: "A senior manager publicly supports a new tool, while the manager's own team quietly avoids using it. Which aspect of stakeholder analysis will help you understand this difference?",
    options: [
      { id: "A", text: "Their attitudes toward the change and its outcomes" },
      { id: "B", text: "Their position in the organizational chart" },
      { id: "C", text: "The number of requirements each of them submitted" },
      { id: "D", text: "The order in which they joined the initiative" }
    ],
    answer: "A",
    explanation: "Plan Stakeholder Engagement (3.2) analizza, oltre ai ruoli, gli atteggiamenti degli stakeholder, cioè ciò che può influenzarne azioni e comportamenti, insieme all'autorità decisionale e al livello di influenza. La posizione nell'organigramma o il numero di requisiti inviati non spiegano la resistenza silenziosa."
  },

  {
    id: "S7-10", domain: 7, activity: "7.4", style: "knowledge",
    source: "BABOK Guide, 9.5.1",
    stem: "Which behavior BEST indicates effective facilitation?",
    options: [
      { id: "A", text: "Ensuring every participant's views are heard and understood" },
      { id: "B", text: "Deciding quickly on behalf of the whole group to save time" },
      { id: "C", text: "Limiting discussion to the most senior participants" },
      { id: "D", text: "Avoiding any intervention once the session has begun" }
    ],
    answer: "A",
    explanation: "La Facilitation (9.5.1) consiste nel moderare le discussioni perché tutti possano esprimere il proprio punto di vista e riconoscere quello degli altri; il facilitatore è neutrale ma interviene quando serve. Decidere per il gruppo, ascoltare solo i più anziani o non intervenire mai contraddicono questa definizione."
  },

  {
    id: "S7-11", domain: 7, activity: "7.4", style: "applied",
    source: "BABOK Guide, 3.2",
    stem: "You need agreement on a change to approval limits. Before scheduling a meeting, you check which stakeholders have the authority to approve changes to business analysis deliverables. Which stakeholder characteristic are you examining?",
    options: [
      { id: "A", text: "Decision-making authority" },
      { id: "B", text: "Level of interest" },
      { id: "C", text: "Attitude toward collaboration" },
      { id: "D", text: "Proximity to the solution" }
    ],
    answer: "A",
    explanation: "Fra le caratteristiche analizzate in Plan Stakeholder Engagement (3.2) c'è l'autorità decisionale: il livello di autorità di ciascuno su attività, deliverable e modifiche del lavoro di business analysis. Interesse, atteggiamento e vicinanza alla soluzione sono informazioni utili, ma non dicono chi può approvare."
  },

  /* ==========================================================================
     DOMINIO 8 — Value (10% · 5 domande su 50)
     ========================================================================== */

  // 8.1 Understand the outcome that needs to be produced

  {
    id: "S8-01", domain: 8, activity: "8.1", style: "knowledge",
    source: "BABOK Guide, 6.2",
    stem: "Which statement is an objective rather than a goal?",
    options: [
      { id: "A", text: "Reduce average call wait time to two minutes by June" },
      { id: "B", text: "Become the most trusted service provider in the region" },
      { id: "C", text: "Improve the experience of customers who call us" },
      { id: "D", text: "Strengthen the company's reputation for reliability" }
    ],
    answer: "A",
    explanation: "I goal sono di lungo termine, continuativi e qualitativi; gli objective sono descrittivi, granulari e specifici, con un valore misurabile e una scadenza. Ridurre l'attesa a due minuti entro giugno è un objective; le altre tre frasi sono goal."
  },

  {
    id: "S8-02", domain: 8, activity: "8.1", style: "applied",
    source: "BABOK Guide, 6.2",
    stem: "Leadership agrees that customer onboarding must change. Before discussing how, they ask you to describe the conditions that must exist once the change succeeds. Which task supports this request?",
    options: [
      { id: "A", text: "Define Future State" },
      { id: "B", text: "Define Change Strategy" },
      { id: "C", text: "Analyze Current State" },
      { id: "D", text: "Define Design Options" }
    ],
    answer: "A",
    explanation: "Define Future State (6.2) stabilisce l'insieme delle condizioni necessarie per soddisfare il bisogno di business: dice dove si vuole arrivare. Define Change Strategy (6.4) dice come arrivarci; Analyze Current State (6.1) descrive il punto di partenza; Define Design Options (7.5) riguarda le alternative di soluzione."
  },

  // 8.2 Help support the team in creating value

  {
    id: "S8-03", domain: 8, activity: "8.2", style: "applied",
    source: "BABOK Guide, 8.3",
    stem: "A new order system meets its requirements, but checkout slows down because one integration component responds slowly and holds back the others. What kind of limitation is this?",
    options: [
      { id: "A", text: "A solution limitation, internal to the solution" },
      { id: "B", text: "An enterprise limitation, due to company culture" },
      { id: "C", text: "A stakeholder limitation, due to lack of training" },
      { id: "D", text: "A regulatory limitation, due to external rules" }
    ],
    answer: "A",
    explanation: "Un componente lento che rallenta l'intera soluzione è un fattore interno: lo esamina Assess Solution Limitations (8.3), perché le dipendenze interne possono limitare la prestazione del tutto a quella del componente meno efficace. Cultura e formazione sono invece fattori esterni alla soluzione, che esamina Assess Enterprise Limitations (8.4); una norma esterna non spiegherebbe il rallentamento di un componente."
  },

  {
    id: "S8-04", domain: 8, activity: "8.2", style: "applied",
    source: "BABOK Guide, 8.1 e 8.2",
    stem: "Your team has collected six months of data on a new billing process, but nobody has interpreted it yet. What should happen NEXT?",
    options: [
      { id: "A", text: "Analyze the data to understand performance against value" },
      { id: "B", text: "Collect six more months of data before drawing conclusions" },
      { id: "C", text: "Archive the data, since collecting it was the goal" },
      { id: "D", text: "Replace the measures with new ones chosen by the team" }
    ],
    answer: "A",
    explanation: "Measure Solution Performance (8.1) definisce e raccoglie le misure; Analyze Performance Measures (8.2) le trasforma in informazioni sulla prestazione della soluzione rispetto al valore atteso. Dati raccolti e mai analizzati non producono decisioni."
  },

  {
    id: "S8-05", domain: 8, activity: "8.2", style: "applied",
    source: "BABOK Guide, 8.4",
    stem: "Six months after launch, many staff still use a workaround instead of the new tool, and interviews show they do not understand why it was introduced. What should you assess?",
    options: [
      { id: "A", text: "Enterprise limitations, including culture and awareness" },
      { id: "B", text: "Solution limitations, including defects in the interface" },
      { id: "C", text: "The traceability of the original requirements" },
      { id: "D", text: "The accuracy of the project's cost estimates" }
    ],
    answer: "A",
    explanation: "Assess Enterprise Limitations (8.4) esamina i fattori esterni alla soluzione che ne limitano il valore, cultura compresa; uno degli scopi della valutazione culturale è capire se gli stakeholder sanno perché la soluzione esiste. Qui lo strumento funziona: il limite è fuori da esso."
  },

  // 8.3 Communicate the value of initiatives or solutions to stakeholders

  {
    id: "S8-06", domain: 8, activity: "8.3", style: "applied",
    source: "Syllabus Map 8.3 · BABOK Guide, 4.4",
    stem: "You must present the results of a warehouse automation project to the executive team. Which message will BEST communicate its value?",
    options: [
      { id: "A", text: "Order errors fell by 30%, saving about €200,000 a year" },
      { id: "B", text: "The team completed 42 user stories across six sprints" },
      { id: "C", text: "The robots were installed two weeks ahead of schedule" },
      { id: "D", text: "The new software runs on a modern cloud architecture" }
    ],
    answer: "A",
    explanation: "Comunicare il valore significa mostrare il beneficio per l'organizzazione nei termini che contano per il pubblico: per i dirigenti, errori ridotti e risparmi. User stories completate, tempi di installazione e architettura descrivono il progetto o la tecnologia, non il valore."
  },

  {
    id: "S8-07", domain: 8, activity: "8.3", style: "applied",
    source: "BABOK Guide, 5.5 · task card IIBA",
    stem: "The requirements for a new loyalty program are complete, and development cannot start until the stakeholders with the necessary authority confirm them. Which task applies?",
    options: [
      { id: "A", text: "Approve Requirements and Designs" },
      { id: "B", text: "Verify Requirements and Designs" },
      { id: "C", text: "Maintain Requirements and Designs" },
      { id: "D", text: "Trace Requirements and Designs" }
    ],
    answer: "A",
    explanation: "Ottenere l'accordo e l'approvazione degli stakeholder con l'autorità necessaria, perché il lavoro possa proseguire, è Approve Requirements and Designs (5.5). Verify (7.2) controlla la qualità, Maintain (5.2) tiene requisiti e design accurati nel tempo, Trace (5.1) ne gestisce le relazioni."
  },

  // 8.4 Measure the value delivered by your initiatives or solutions

  {
    id: "S8-08", domain: 8, activity: "8.4", style: "knowledge",
    source: "BABOK Guide, 10.28",
    stem: "Which statement BEST describes what a key performance indicator (KPI) measures?",
    options: [
      { id: "A", text: "Progress toward a strategic goal or objective" },
      { id: "B", text: "The volume of outputs produced by a process" },
      { id: "C", text: "The risks that could affect the initiative" },
      { id: "D", text: "The date by which the solution will be complete" }
    ],
    answer: "A",
    explanation: "Un KPI è un indicatore che misura il progresso verso un goal o un objective strategico. Contare gli output di un processo è una misura qualunque, non necessariamente un KPI; rischi e scadenze sono altri strumenti di gestione."
  },

  {
    id: "S8-09", domain: 8, activity: "8.4", style: "applied",
    source: "BABOK Guide, 10.28",
    stem: "A city launched a new online permit service. To show the council that residents find it useful, which indicator would be MOST appropriate?",
    options: [
      { id: "A", text: "Resident satisfaction ratings for the service" },
      { id: "B", text: "Average server response time in milliseconds" },
      { id: "C", text: "Number of staff hours spent on the launch" },
      { id: "D", text: "Count of features delivered in the first release" }
    ],
    answer: "A",
    explanation: "Per sostenere che i residenti trovano utile il servizio serve un indicatore che misuri la loro esperienza, come la soddisfazione. Tempi di risposta del server e ore di lavoro sono indicatori tecnici o di processo; le funzionalità consegnate misurano il progetto, non l'utilità."
  },

  {
    id: "S8-10", domain: 8, activity: "8.4", style: "applied",
    source: "BABOK Guide, 10.28",
    stem: "You want to measure client satisfaction, but there is no survey and none can be run this year. What could you use instead?",
    options: [
      { id: "A", text: "A proxy, such as the share of contracts renewed" },
      { id: "B", text: "Nothing, since satisfaction cannot be measured" },
      { id: "C", text: "The sponsor's opinion of how the clients feel" },
      { id: "D", text: "The number of features added for the clients" }
    ],
    answer: "A",
    explanation: "Quando i dati per un indicatore diretto mancano o non si possono raccogliere con regolarità, si usa un proxy: l'esempio del BABOK è proprio la quota di contratti rinnovati al posto di un'indagine sulla soddisfazione. Rinunciare alla misura o affidarsi a un'opinione non sono alternative valide."
  },

  {
    id: "S8-11", domain: 8, activity: "8.4", style: "knowledge",
    source: "BABOK Guide, 3.5",
    stem: "Which task assesses the business analysis work itself, rather than the solution, and plans how to improve it?",
    options: [
      { id: "A", text: "Identify Business Analysis Performance Improvements" },
      { id: "B", text: "Measure Solution Performance" },
      { id: "C", text: "Analyze Performance Measures" },
      { id: "D", text: "Recommend Actions to Increase Solution Value" }
    ],
    answer: "A",
    explanation: "Identify Business Analysis Performance Improvements (3.5) valuta il lavoro di analisi e pianifica come migliorarlo. Measure Solution Performance (8.1), Analyze Performance Measures (8.2) e Recommend Actions to Increase Solution Value (8.5) guardano invece alla soluzione."
  },

  /* ==========================================================================
     DOMINIO 9 — Context (10% · 5 domande su 50)
     ========================================================================== */

  // 9.1 Ensure that information within your initiative is validated for the intended purpose

  {
    id: "S9-01", domain: 9, activity: "9.1", style: "applied",
    source: "BABOK Guide, 4.3",
    stem: "After a series of interviews, you compare your notes with each interviewee's documents and with what the other interviewees said, looking for errors and contradictions. Which task are you performing?",
    options: [
      { id: "A", text: "Confirm Elicitation Results" },
      { id: "B", text: "Verify Requirements and Designs" },
      { id: "C", text: "Validate Requirements and Designs" },
      { id: "D", text: "Conduct Elicitation" }
    ],
    answer: "A",
    explanation: "Confrontare i risultati dell'elicitation con la loro fonte e con gli altri risultati, cercando errori, omissioni, conflitti e ambiguità, è Confirm Elicitation Results (4.3): una revisione molto meno formale di quelle svolte in analisi. Verify (7.2) controlla la qualità dei requisiti già specificati; Validate (7.3) il loro allineamento agli obiettivi."
  },

  {
    id: "S9-02", domain: 9, activity: "9.1", style: "applied",
    source: "BABOK Guide, 7.2",
    stem: "A requirement states that search results must appear quickly. Testers say they cannot tell whether it has been met. Which quality characteristic is the requirement missing?",
    options: [
      { id: "A", text: "Unambiguous" },
      { id: "B", text: "Atomic" },
      { id: "C", text: "Concise" },
      { id: "D", text: "Prioritized" }
    ],
    answer: "A",
    explanation: "«Rapidamente» può significare cose diverse per persone diverse: il requisito non è unambiguous, cioè non è formulato in modo da rendere chiaro se una soluzione lo soddisfa, e per questo non si riesce nemmeno a verificarlo. Atomic, concise e prioritized sono altre caratteristiche di qualità di Verify Requirements and Designs (7.2), qui non in discussione."
  },

  {
    id: "S9-03", domain: 9, activity: "9.1", style: "applied", cluster: "requirements-repository",
    source: "BABOK Guide, 3.4 e 5.2",
    stem: "Requirements for a multi-country initiative change every week, and stakeholders often work from outdated copies attached to old emails. What is the MOST effective way to address this?",
    options: [
      { id: "A", text: "Keep requirements in a shared repository as the single source" },
      { id: "B", text: "Email the full document to everyone after each change" },
      { id: "C", text: "Freeze the requirements until the initiative ends" },
      { id: "D", text: "Ask each country to maintain its own local version" }
    ],
    answer: "A",
    explanation: "Plan Business Analysis Information Management (3.4) stabilisce come conservare le informazioni e come accedervi; un repository condiviso, aggiornato con Maintain Requirements and Designs (5.2), elimina le copie superate. Spedire documenti a ogni modifica moltiplica le versioni; congelare i requisiti o dividerli per paese peggiora il problema."
  },

  // 9.2 Understand the environmental constraints in which your organization operates

  {
    id: "S9-04", domain: 9, activity: "9.2", style: "applied",
    source: "BABOK Guide, 6.4 · Syllabus Map 9.2",
    stem: "A new data-residency law means the planned hosting region can no longer be used. How should the change strategy and solution scope be treated?",
    options: [
      { id: "A", text: "Re-examined, to stay aligned with the future state" },
      { id: "B", text: "Kept as planned, since they were already approved" },
      { id: "C", text: "Suspended until the law is changed or withdrawn" },
      { id: "D", text: "Left to the legal team, outside business analysis" }
    ],
    answer: "A",
    explanation: "Quando un vincolo nuovo rende impraticabile l'approccio scelto, strategia di cambiamento e solution scope si riesaminano per restare allineati allo stato futuro: lo scope può evolvere. Mantenerli invariati, sospendere tutto o considerare il vincolo solo una questione legale ignora il Context."
  },

  {
    id: "S9-05", domain: 9, activity: "9.2", style: "applied",
    source: "BABOK Guide, 6.1 e 6.4",
    stem: "While analyzing the current state, you learn that all new systems must use the company's single sign-on and that budgets are frozen until next year. How should you treat this information?",
    options: [
      { id: "A", text: "As constraints that will shape the change strategy" },
      { id: "B", text: "As requirements to deliver in the first release" },
      { id: "C", text: "As risks that can safely be ignored for now" },
      { id: "D", text: "As assumptions to confirm after go-live" }
    ],
    answer: "A",
    explanation: "Vincoli come policy, regolamenti, tecnologia o budget emergono dall'analisi dello stato attuale e influenzano la strategia del cambiamento (Define Change Strategy, 6.4). Non sono funzionalità da consegnare, né rischi o assunzioni da rinviare."
  },

  // 9.3 Understand the impact of technology trends on your initiative

  {
    id: "S9-06", domain: 9, activity: "9.3", style: "applied", cluster: "elicitation-experiments",
    source: "BABOK Guide, 4.2 · Syllabus Map 9.3",
    stem: "No one in your organization has used the document-recognition service a vendor is offering, and its accuracy on your forms is unknown. Which approach BEST produces the missing information?",
    options: [
      { id: "A", text: "A proof of concept on a sample of real forms" },
      { id: "B", text: "A survey of staff opinions about the service" },
      { id: "C", text: "A review of the vendor's marketing brochure" },
      { id: "D", text: "A workshop to vote on whether to adopt it" }
    ],
    answer: "A",
    explanation: "Quando un'informazione non si può ottenere da persone o documenti, serve un esperimento: una proof of concept su moduli reali misura l'accuratezza che nessuno conosce. Opinioni, materiale promozionale e votazioni non producono il dato mancante."
  },

  {
    id: "S9-07", domain: 9, activity: "9.3", style: "applied",
    source: "Syllabus Map 9.3 · BABOK Guide, 10.38",
    stem: "Your company is considering moving its call center to a new AI-based routing platform. What should you assess FIRST?",
    options: [
      { id: "A", text: "Its benefits and risks against the initiative's goals" },
      { id: "B", text: "The number of competitors that already use it" },
      { id: "C", text: "The age of the call center's current platform" },
      { id: "D", text: "The training budget offered by the vendor's partners" }
    ],
    answer: "A",
    explanation: "Davanti a una tecnologia nuova il primo passo è valutarne benefici e rischi rispetto agli obiettivi dell'iniziativa: è ciò che permette di decidere se e come integrarla. La diffusione fra i concorrenti o l'età della piattaforma attuale possono essere informazioni utili, ma non bastano a decidere."
  },

  {
    id: "S9-08", domain: 9, activity: "9.3", style: "knowledge",
    source: "BABOK Guide, 9.6.2",
    stem: "Which competency covers using tools to model, document, and track requirements and their relationships?",
    options: [
      { id: "A", text: "Business analysis tools and technology" },
      { id: "B", text: "Office productivity tools and technology" },
      { id: "C", text: "Communication tools and technology" },
      { id: "D", text: "Methodology knowledge" }
    ],
    answer: "A",
    explanation: "Business Analysis Tools and Technology (9.6.2) riguarda gli strumenti per modellare, diagrammare, documentare e tracciare i requisiti e le loro relazioni. Office Productivity Tools and Technology (9.6.1) serve a organizzare e comunicare informazioni; Communication Tools and Technology (9.6.3) alle interazioni con team virtuali e co-locati."
  },

  // 9.4 Understand industry benchmarks and reference standards of practice

  {
    id: "S9-09", domain: 9, activity: "9.4", style: "applied",
    source: "BABOK Guide, 9.3.2",
    stem: "Before starting work for a new client in the energy sector, you study market trends, key regulations, and how competitors serve their customers. Which competency are you developing?",
    options: [
      { id: "A", text: "Industry knowledge" },
      { id: "B", text: "Organization knowledge" },
      { id: "C", text: "Solution knowledge" },
      { id: "D", text: "Methodology knowledge" }
    ],
    answer: "A",
    explanation: "Tendenze di mercato, regolamenti e pratiche dei concorrenti sono il campo dell'Industry Knowledge (9.3.2), che guarda fuori dall'impresa. Organization Knowledge (9.3.3) guarda dentro: struttura, unità e canali di autorità; Solution Knowledge (9.3.4) riguarda le soluzioni esistenti; Methodology Knowledge (9.3.5) i metodi di lavoro."
  },

  {
    id: "S9-10", domain: 9, activity: "9.4", style: "applied",
    source: "BABOK Guide, 2.4",
    stem: "Your organization must comply with an industry data-security standard that an external authority enforces through regular audits. Which stakeholder role does that authority represent?",
    options: [
      { id: "A", text: "Regulator" },
      { id: "B", text: "Sponsor" },
      { id: "C", text: "Supplier" },
      { id: "D", text: "Domain subject matter expert" }
    ],
    answer: "A",
    explanation: "Il regolatore definisce e fa rispettare standard, imposti tramite legislazione, governance aziendale, standard di audit o centri di competenza. Lo sponsor finanzia e autorizza; il fornitore offre prodotti o servizi; il domain SME porta conoscenza del tema."
  },

  {
    id: "S9-11", domain: 9, activity: "9.4", style: "knowledge",
    source: "BABOK Guide, 10.9",
    stem: "Why should business rules be managed independently of how they are implemented?",
    options: [
      { id: "A", text: "So business people can find and change them easily" },
      { id: "B", text: "So developers can change them without consulting anyone" },
      { id: "C", text: "So they never need to be validated by stakeholders" },
      { id: "D", text: "So they can be stored only in the source code" }
    ],
    answer: "A",
    explanation: "Business Rules Analysis (10.9) raccomanda di gestire le regole indipendentemente dalla tecnologia che le implementa, così restano disponibili e comprensibili per chi lavora nel business e si possono rivedere e cambiare. Le altre opzioni vanno nella direzione opposta: chiudono le regole nel codice o le sottraggono alla validazione."
  }

];
