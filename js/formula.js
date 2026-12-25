(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// [quantity, formula, meaning, units, question, options, answerIndex, worked explanation]
const FS=[
{n:'Key numbers',e:[
['Speed in soft tissue','c = 1,540 m/s = 1.54 mm/µs','The default speed the scanner uses to turn echo time into depth.','m/s, mm/µs','A pulse travels 3.08 mm through soft tissue. How long does that take?',['0.5 µs','2 µs','4.7 µs','20 µs'],1,'time = distance ÷ speed = 3.08 mm ÷ 1.54 mm/µs = 2 µs.'],
['Round-trip time','13 µs per cm of depth','Converts echo time to depth and back.','µs per cm','An echo returns 65 µs after the pulse was sent. How deep is the reflector?',['2.5 cm','5 cm','8.5 cm','10 cm'],1,'Depth = time ÷ 13 µs per cm = 65 ÷ 13 = 5 cm. The 13 µs already includes the trip down and back.'],
['Soft-tissue attenuation','≈ 0.5 dB per cm per MHz','Loss grows with both path length and frequency.','dB','How much does a 6 MHz beam lose travelling one way through 2 cm of soft tissue?',['3 dB','6 dB','12 dB','24 dB'],1,'Loss = 0.5 × 6 MHz × 2 cm = 6 dB.'],
['Highest usable PRF','PRF ≈ 77,000 ÷ depth (cm) Hz','Each echo must return before the next pulse leaves.','Hz','What is the highest usable PRF when imaging to a depth of 11 cm?',['700 Hz','7,000 Hz','14,000 Hz','70,000 Hz'],1,'77,000 ÷ 11 = 7,000 Hz.'],
['Nyquist limit','Nyquist limit = PRF ÷ 2','Largest Doppler shift shown without aliasing.','Hz, kHz','With a PRF of 6 kHz, what is the largest Doppler shift displayed without aliasing?',['6 kHz','12 kHz','3 kHz','1.5 kHz'],2,'Nyquist limit = 6 kHz ÷ 2 = 3 kHz. Larger shifts wrap around the scale (aliasing).'],
['Doppler angle','θ ≤ 60° (cos 60° = 0.5)','Past 60°, small angle errors become large velocity errors.','degrees','Why should the Doppler angle be kept at 60° or less?',['Beyond 60° blood flow stops','Beyond 60° cos θ changes steeply, so small angle errors cause large velocity errors','Beyond 60° the PRF doubles','Beyond 60° the Nyquist limit disappears'],1,'cos θ falls quickly as θ approaches 90°, so a few degrees of angle error changes the calculated velocity a lot. At 90° cos θ = 0 and no shift is detected.'],
['Decibel anchors','+3 dB = ×2 · +10 dB = ×10','Intensity changes live on a log scale.','dB','Intensity rises by 13 dB. By what factor does it increase?',['×30','×13','×130','×20'],3,'13 dB = 10 dB + 3 dB, which is ×10 then ×2 = ×20. Decibels add while the factors multiply.'],
['Speed by medium','air 330 < fat 1,450 < soft tissue 1,540 < muscle 1,580–1,600 < bone 2,000–4,000 m/s','Speed rises with stiffness, falls with density, and is set by the medium alone.','m/s','Which list orders the media from slowest to fastest speed of sound?',['air, fat, soft tissue, bone','fat, air, soft tissue, bone','air, soft tissue, fat, bone','bone, soft tissue, fat, air'],0,'Air is slowest (≈330 m/s), then fat (1,450), soft tissue (1,540), and bone (2,000–4,000) is fastest.']
]},
{n:'Waves and pulses',e:[
['Speed','c = f × λ','Fixed by the medium.','m/s, mm/µs','A 5 MHz wave has a wavelength of 0.308 mm. What is its propagation speed?',['154 m/s','308 m/s','1,540 m/s','15,400 m/s'],2,'c = f × λ = 5,000,000 Hz × 0.000308 m = 1,540 m/s, the soft-tissue value.'],
['Wavelength','λ = c ÷ f  ·  soft tissue: λ (mm) = 1.54 ÷ f (MHz)','Distance travelled in one cycle; shrinks as frequency rises.','mm','What is the wavelength of a 7 MHz beam in soft tissue?',['0.22 mm','0.45 mm','2.2 mm','10.8 mm'],0,'λ = 1.54 ÷ 7 = 0.22 mm.'],
['Period','T = 1 ÷ f  ·  T (µs) = 1 ÷ f (MHz)','Duration of a single cycle.','µs','What is the period of a 4 MHz wave?',['0.04 µs','0.25 µs','2.5 µs','4 µs'],1,'T = 1 ÷ 4 MHz = 0.25 µs.'],
['Pulse duration','PD = n × T','How long the transmitter is on for one pulse.','µs','A pulse has 4 cycles at 5 MHz. What is the pulse duration?',['0.05 µs','1.25 µs','20 µs','0.8 µs'],3,'T = 1 ÷ 5 = 0.2 µs, so PD = 4 × 0.2 = 0.8 µs.'],
['Spatial pulse length','SPL = n × λ','Physical length of one pulse in tissue.','mm','A pulse has 3 cycles at 2 MHz in soft tissue. What is the spatial pulse length?',['0.77 mm','1.54 mm','2.31 mm','4.62 mm'],2,'λ = 1.54 ÷ 2 = 0.77 mm, so SPL = 3 × 0.77 = 2.31 mm.'],
['Pulse repetition period','PRP (µs) = 13 × depth (cm)','Start of one pulse to the start of the next, listening time included.','µs, ms','What is the PRP when imaging to 8 cm depth?',['26 µs','104 µs','208 µs','1,040 µs'],1,'PRP = 13 × 8 = 104 µs.'],
['Pulse repetition frequency','PRF = 1 ÷ PRP','Pulses per second; drops as imaging depth increases.','Hz','The PRP is 200 µs. What is the PRF?',['200 Hz','2,000 Hz','5,000 Hz','50,000 Hz'],2,'PRF = 1 ÷ 200 µs = 1 ÷ 0.0002 s = 5,000 Hz. Greater depth means a longer PRP and a lower PRF.'],
['Duty factor','DF (%) = PD ÷ PRP × 100','Share of time spent transmitting: well under 1% for imaging, 100% for CW.','%','A pulse lasts 1 µs and the PRP is 250 µs. What is the duty factor?',['0.04%','0.4%','4%','25%'],1,'DF = 1 ÷ 250 × 100 = 0.4%.'],
['Range equation','d = c × t ÷ 2  ·  soft tissue: d (cm) = t (µs) ÷ 13','Where the system places each echo on screen.','cm','An echo arrives 91 µs after transmission. At what depth is it displayed?',['3.5 cm','7 cm','14 cm','118 cm'],1,'d = 91 ÷ 13 = 7 cm.']
]},
{n:'Intensity and attenuation',e:[
['Intensity','I = power ÷ beam area','How concentrated the power is.','W/cm²','A beam carries 4 mW through an area of 2 cm². What is its intensity?',['0.5 mW/cm²','2 mW/cm²','6 mW/cm²','8 mW/cm²'],1,'I = 4 mW ÷ 2 cm² = 2 mW/cm².'],
['Amplitude link','power, I ∝ amplitude²','Doubling amplitude quadruples intensity.','—','The wave amplitude is tripled. By what factor does intensity change?',['×3','×6','×9','×27'],2,'Intensity is proportional to amplitude squared: 3² = 9.'],
['Decibels','dB = 10 × log₁₀(I₂ ÷ I₁)','Relative change on a log scale.','dB','Intensity rises from 1 mW/cm² to 100 mW/cm². What is the change in dB?',['+2 dB','+10 dB','+20 dB','+100 dB'],2,'dB = 10 × log₁₀(100) = 10 × 2 = +20 dB.'],
['Attenuation','dB = 0.5 × f (MHz) × path (cm)','Total loss; for an echo use path = 2 × depth.','dB','What is the total loss of an echo from a reflector at 4 cm using a 5 MHz probe?',['10 dB','20 dB','40 dB','80 dB'],1,'Path = 2 × 4 = 8 cm, so loss = 0.5 × 5 × 8 = 20 dB.'],
['Attenuation coefficient','α ≈ f (MHz) ÷ 2','Loss per centimetre in soft tissue.','dB/cm','What is the attenuation coefficient of 8 MHz sound in soft tissue?',['0.5 dB/cm','2 dB/cm','4 dB/cm','16 dB/cm'],2,'α = 8 ÷ 2 = 4 dB/cm.'],
['Half-value layer','HVL ≈ 6 ÷ f (MHz)','Soft-tissue depth that costs 3 dB (halves intensity).','cm','What is the half-value layer for 3 MHz sound in soft tissue?',['0.5 cm','2 cm','6 cm','18 cm'],1,'HVL = 6 ÷ 3 = 2 cm. After 2 cm the intensity has halved (−3 dB).'],
['Decibel table','+3 dB ×2 · +6 dB ×4 · +10 dB ×10 · +20 dB ×100 (negatives divide)','Quick conversion between dB and intensity change.','dB','A signal changes by −6 dB. What happens to its intensity?',['÷2','÷6','÷10','÷4'],3,'−6 dB is two −3 dB steps, each halving the intensity: ÷2 ÷2 = ÷4.']
]},
{n:'Reflection and refraction',e:[
['Acoustic impedance','Z = ρ × c','A medium’s resistance to sound; soft tissues ≈ 1.4–1.7 MRayl.','rayl','A medium has density 1,000 kg/m³ and sound speed 1,500 m/s. What is its impedance?',['0.67 MRayl','1.5 MRayl','15 MRayl','150 MRayl'],1,'Z = 1,000 × 1,500 = 1,500,000 rayl = 1.5 MRayl.'],
['Intensity reflection','IRC (%) = [(Z₂ − Z₁) ÷ (Z₂ + Z₁)]² × 100','Fraction bounced back at perpendicular incidence.','%','Sound meets a boundary where Z₁ = 1 and Z₂ = 3 MRayl. What percentage of intensity is reflected?',['12.5%','25%','50%','67%'],1,'IRC = [(3 − 1) ÷ (3 + 1)]² × 100 = (0.5)² × 100 = 25%.'],
['Intensity transmission','ITC = 100% − IRC','Fraction that carries on forward.','%','A boundary reflects 4% of the incident intensity. What percentage is transmitted?',['4%','48%','96%','104%'],2,'ITC = 100% − 4% = 96%.'],
['Snell’s law','sin θt ÷ sin θi = c₂ ÷ c₁','How much the beam bends at an oblique boundary.','degrees','An oblique beam passes from soft tissue (1,540 m/s) into a medium with speed 1,450 m/s. How does it bend?',['Toward the normal','Away from the normal','It does not bend','It reflects completely'],0,'The second medium is slower (c₂ < c₁), so sin θt < sin θi. The transmitted angle is smaller and the beam bends toward the normal. A faster second medium bends it away.'],
['Law of reflection','θr = θi','A smooth, angled surface can mirror the beam away from the probe.','degrees','A beam strikes a smooth surface at an incident angle of 40°. What is the reflected angle?',['20°','40°','50°','80°'],1,'The reflected angle equals the incident angle: 40°.']
]},
{n:'Transducer',e:[
['Operating frequency','f = c(element) ÷ (2 × thickness)','Thinner element (or faster material) gives higher pulsed-wave frequency.','MHz','A crystal has an element speed of 4,000 m/s and a thickness of 0.4 mm. What is its operating frequency?',['2.5 MHz','5 MHz','10 MHz','20 MHz'],1,'f = 4,000 m/s ÷ (2 × 0.0004 m) = 5,000,000 Hz = 5 MHz.'],
['Matching layer thickness','thickness = λ ÷ 4','Smooths the impedance step between element and skin.','mm','The wavelength in the matching layer is 0.6 mm. What thickness should the layer be?',['0.3 mm','2.4 mm','0.15 mm','0.075 mm'],2,'Thickness = λ ÷ 4 = 0.6 ÷ 4 = 0.15 mm.'],
['Quality factor','Q = f₀ ÷ bandwidth','Imaging probes are heavily damped: short pulse, wide bandwidth, low Q.','none','A probe has a center frequency of 5 MHz and a bandwidth of 2.5 MHz. What is its Q factor?',['0.5','2','5','12.5'],1,'Q = 5 ÷ 2.5 = 2. A low Q means wide bandwidth and short pulses, which suits imaging.']
]},
{n:'Beam, focus and resolution',e:[
['Near zone length','NZL = D² ÷ (4λ)  ·  soft tissue: NZL (mm) ≈ D² (mm) × f (MHz) ÷ 6','Depth of the natural focus; deeper with a wider crystal or higher frequency.','mm','A 6 mm diameter crystal operates at 5 MHz. Estimate the near zone length in soft tissue.',['7.5 mm','15 mm','30 mm','60 mm'],2,'NZL ≈ D² × f ÷ 6 = 36 × 5 ÷ 6 = 30 mm.'],
['Focal beam width','≈ D ÷ 2 (unfocused)','Narrowest at the end of the near zone; back to about D at twice that depth.','mm','An unfocused crystal has a diameter of 8 mm. What is the beam width at the end of the near zone?',['2 mm','4 mm','8 mm','16 mm'],1,'Beam width at the focus ≈ D ÷ 2 = 4 mm.'],
['Axial resolution','= SPL ÷ 2 = n × λ ÷ 2  ·  soft tissue: ≈ 0.77 × n ÷ f (MHz)','Smaller is better: use higher frequency and fewer cycles per pulse.','mm','What is the axial resolution of a 2-cycle pulse at 5 MHz in soft tissue?',['0.77 mm','0.154 mm','3.08 mm','0.308 mm'],3,'Axial resolution ≈ 0.77 × 2 ÷ 5 = 0.308 mm.'],
['Lateral resolution','= beam width','Best at the focus; improved by focusing.','mm','At what depth is lateral resolution best?',['At the transducer face','At the focus','It is equal at all depths','In the far field'],1,'Lateral resolution equals beam width, and the beam is narrowest at the focus.'],
['Elevational resolution','= slice thickness','Detail across the image plane; poor values cause slice-thickness artifact.','mm','Poor elevational resolution (a thick slice) produces which artifact?',['Slice-thickness artifact','Aliasing','Reverberation','Mirror image'],0,'A thick slice averages echoes from outside the intended plane and fills anechoic structures (slice-thickness artifact).'],
['Frame rate','≈ 77,000 ÷ (depth (cm) × lines × focal zones)','Each line needs one round trip per focal zone.','Hz','At 10 cm depth with 100 scan lines and one focal zone, what is the frame rate?',['7.7 Hz','77 Hz','770 Hz','7,700 Hz'],1,'Frame rate ≈ 77,000 ÷ (10 × 100 × 1) = 77 Hz.'],
['Temporal resolution','follows frame rate','Higher frame rate tracks motion better.','none','Which change improves temporal resolution?',['Add more focal zones','Increase imaging depth','Narrow the sector width','Increase line density'],2,'Narrowing the sector means fewer lines per frame, so the frame rate rises. The other changes lower it.']
]},
{n:'Doppler',e:[
['Doppler shift','Δf = 2 × f₀ × v × cos θ ÷ c','Frequency change caused by moving blood.','Hz, kHz','A 5 MHz beam meets blood moving at 0.77 m/s along the beam (θ = 0°). What is the Doppler shift?',['2.5 kHz','5 kHz','10 kHz','50 kHz'],1,'Δf = 2 × 5,000,000 × 0.77 × 1 ÷ 1,540 = 5,000 Hz = 5 kHz.'],
['Velocity','v = Δf × c ÷ (2 × f₀ × cos θ)','What the machine reports after angle correction.','m/s','Δf = 2 kHz, f₀ = 4 MHz and θ = 60°. What is the velocity?',['0.19 m/s','0.385 m/s','0.77 m/s','1.54 m/s'],2,'v = 2,000 × 1,540 ÷ (2 × 4,000,000 × 0.5) = 3,080,000 ÷ 4,000,000 = 0.77 m/s.'],
['Nyquist limit','fN = PRF ÷ 2','Largest shift pulsed or colour Doppler can show correctly.','Hz, kHz','The Doppler scale shows ±4 kHz without aliasing. What is the PRF?',['2 kHz','4 kHz','8 kHz','16 kHz'],2,'Nyquist limit = PRF ÷ 2, so PRF = 2 × 4 kHz = 8 kHz.'],
['Max velocity before aliasing','vmax = (PRF ÷ 2) × c ÷ (2 × f₀ × cos θ)','Raised by a higher PRF or a lower transmit frequency.','m/s','PRF = 8 kHz, f₀ = 4 MHz and θ = 0°. What is the maximum velocity before aliasing?',['0.385 m/s','0.77 m/s','1.54 m/s','3.08 m/s'],1,'vmax = 4,000 × 1,540 ÷ (2 × 4,000,000 × 1) = 6,160,000 ÷ 8,000,000 = 0.77 m/s.'],
['Angle and cos θ','cos 0° = 1 · 30° = 0.87 · 45° = 0.71 · 60° = 0.50 · 90° = 0','The shift shrinks as the angle grows.','—','Compared with a 0° angle, what happens to the Doppler shift at 60°?',['It is unchanged','It is halved','It doubles','It becomes zero'],1,'Δf is proportional to cos θ and cos 60° = 0.5, so the shift is half the 0° value. At 90° it would be zero.']
]},
{n:'Hemodynamics',e:[
['Simplified Bernoulli','ΔP = 4v²','Pressure drop across a narrowing from peak velocity (v in m/s).','mmHg','Peak velocity across a stenosis is 3 m/s. What is the pressure gradient?',['12 mmHg','24 mmHg','36 mmHg','144 mmHg'],2,'ΔP = 4 × 3² = 4 × 9 = 36 mmHg.'],
['Full Bernoulli','ΔP = 4(v₂² − v₁²)','Use when the velocity before the narrowing is not small.','mmHg','Velocity before a narrowing is 1 m/s and after it is 3 m/s. What is the gradient?',['16 mmHg','32 mmHg','36 mmHg','64 mmHg'],1,'ΔP = 4 × (3² − 1²) = 4 × 8 = 32 mmHg. The simplified formula would give 36 mmHg.'],
['Continuity','A₁ × v₁ = A₂ × v₂','Flow in equals flow out, so speed rises where the channel narrows.','cm² × cm/s','Blood moves at 20 cm/s through an area of 3 cm², then enters a narrowing of 1.5 cm². What is the speed there?',['10 cm/s','20 cm/s','40 cm/s','80 cm/s'],2,'v₂ = A₁ × v₁ ÷ A₂ = 3 × 20 ÷ 1.5 = 40 cm/s.'],
['Aortic valve area','AVA = LVOT area × LVOT VTI ÷ AV VTI','Continuity applied to a stenotic aortic valve.','cm²','LVOT area 3 cm², LVOT VTI 20 cm, AV VTI 60 cm. What is the valve area?',['0.5 cm²','1.0 cm²','2.0 cm²','9.0 cm²'],1,'AVA = 3 × 20 ÷ 60 = 1.0 cm².'],
['Volume flow','Q = mean v × cross-sectional area','Blood volume passing per second.','mL/s','Mean velocity is 30 cm/s in a vessel with cross-sectional area 2 cm². What is the volume flow?',['15 mL/s','32 mL/s','60 mL/s','120 mL/s'],2,'Q = 30 cm/s × 2 cm² = 60 cm³/s = 60 mL/s.'],
['Flow and resistance','Q = ΔP ÷ R','Flow needs a pressure difference; resistance opposes it.','mL/s','If the pressure difference doubles and the resistance stays the same, what happens to flow?',['It halves','It is unchanged','It doubles','It quadruples'],2,'Q = ΔP ÷ R, so flow is proportional to ΔP. Doubling ΔP doubles Q.'],
['Poiseuille','Q = ΔP × π × r⁴ ÷ (8 × η × L)','Steady flow in a long straight tube; radius dominates.','mL/s','The vessel radius is halved with everything else unchanged. What happens to flow?',['It halves','It falls to ¼','It falls to ⅛','It falls to 1⁄16'],3,'Flow depends on r⁴. (½)⁴ = 1⁄16, so flow drops to one-sixteenth.'],
['Resistance','R = 8 × η × L ÷ (π × r⁴)','Halve the radius and resistance rises 16-fold.','relative','Vessel length doubles while radius and viscosity are unchanged. What happens to resistance?',['It is unchanged','It doubles','It quadruples','It rises 16-fold'],1,'Resistance is proportional to L, so doubling the length doubles it. Only a change in radius carries the fourth-power effect.'],
['Reynolds number','Re = ρ × v × d ÷ η','Above roughly 2,000, flow tends toward turbulence.','none','Which change makes turbulence more likely?',['Higher blood viscosity','A smaller vessel diameter','Higher flow velocity','Lower blood density'],2,'Re rises with density, velocity and diameter, and falls with viscosity. Higher velocity pushes Re toward and above ≈2,000.']
]},
{n:'Bioeffect indices',e:[
['Mechanical index','MI = peak rarefactional pressure (MPa) ÷ √f (MHz)','Gauges cavitation-type (non-thermal) risk; higher at low frequency and high pressure.','none','Peak rarefactional pressure is 1.2 MPa at 4 MHz. What is the mechanical index?',['0.3','0.6','1.2','4.8'],1,'MI = 1.2 ÷ √4 = 1.2 ÷ 2 = 0.6.'],
['Thermal index','TI = acoustic power ÷ power that would warm tissue by 1 °C','Gauges heating risk; shown as TIS (soft tissue), TIB (bone), TIC (cranial bone).','none','The probe delivers 20 mW and 10 mW would warm tissue by 1 °C. What is the thermal index?',['0.5','2','10','200'],1,'TI = 20 ÷ 10 = 2. Under the model’s assumptions, that estimates a maximum temperature rise of about 2 °C.']
]},
{n:'Who sets what',e:[
['Source parameters','Source: frequency, period, amplitude, power, intensity, pulse duration, PRP, PRF, duty factor','Depth moves PRP, PRF and duty factor. The output control moves amplitude, power and intensity.','—','Which parameter changes when the sonographer increases the imaging depth?',['Frequency','PRF','Propagation speed','Pulse duration'],1,'Greater depth lengthens the listening time, so PRP rises while PRF and duty factor fall. Frequency and pulse duration are fixed by the probe.'],
['Medium parameter','Medium: propagation speed','Nothing the sonographer can change.','m/s','Which parameter is determined by the medium alone?',['Frequency','Pulse duration','Propagation speed','PRF'],2,'Propagation speed depends on the stiffness and density of the medium. The source sets frequency and the other pulse parameters.'],
['Source and medium','Source and medium: wavelength, spatial pulse length','Nothing directly.','mm','Which pair of parameters depends on both the source and the medium?',['Wavelength and spatial pulse length','Frequency and period','PRF and PRP','Amplitude and power'],0,'λ = c ÷ f and SPL = n × λ involve both the medium (c) and the source (f, n).']
]},
{n:'Practice calculations',e:[
['Wavelength, 3 MHz','1.54 ÷ 3','Worked example from the sheet.','mm','What is the wavelength of a 3 MHz beam in soft tissue?',['0.26 mm','0.51 mm','1.03 mm','5.1 mm'],1,'λ = 1.54 ÷ 3 = 0.51 mm.'],
['Depth from echo time, 39 µs','39 ÷ 13','Worked example from the sheet.','cm','An echo returns 39 µs after transmission. What is the depth of the reflector?',['1.5 cm','3 cm','6 cm','30 cm'],1,'Depth = 39 ÷ 13 = 3 cm.'],
['Max PRF and Nyquist limit at 8 cm','77,000 ÷ 8 = 9,625; then ÷ 2','Worked example from the sheet.','Hz','What are the maximum PRF and the Nyquist limit at 8 cm depth?',['9,600 Hz; 4,800 Hz','4,800 Hz; 2,400 Hz','19,200 Hz; 9,600 Hz','616,000 Hz; 308,000 Hz'],0,'Max PRF = 77,000 ÷ 8 ≈ 9,600 Hz. Nyquist limit = 9,600 ÷ 2 ≈ 4,800 Hz.'],
['Duty factor: 3 cycles, 5 MHz, 10 cm','PD = 3 ÷ 5 = 0.6 µs; PRP = 130 µs','Worked example from the sheet.','%','A pulse of 3 cycles at 5 MHz is used at 10 cm depth. What is the duty factor?',['0.046%','0.46%','4.6%','46%'],1,'PD = 3 × 0.2 µs = 0.6 µs and PRP = 13 × 10 = 130 µs. DF = 0.6 ÷ 130 × 100 ≈ 0.46%.'],
['Round-trip loss, 4 MHz, 5 cm','0.5 × 4 × 10','Worked example from the sheet.','dB','What is the round-trip loss for 4 MHz sound reflected at 5 cm?',['10 dB','20 dB','40 dB','2 dB'],1,'Path = 2 × 5 = 10 cm, so loss = 0.5 × 4 × 10 = 20 dB.'],
['Axial resolution: 2 cycles at 7 MHz','0.77 × 2 ÷ 7','Worked example from the sheet.','mm','What is the axial resolution of a 2-cycle pulse at 7 MHz?',['0.11 mm','0.22 mm','0.44 mm','1.54 mm'],1,'Axial resolution ≈ 0.77 × 2 ÷ 7 ≈ 0.22 mm.'],
['Pressure gradient at 2 m/s','4 × 2²','Worked example from the sheet.','mmHg','What is the pressure gradient at a peak velocity of 2 m/s?',['4 mmHg','8 mmHg','16 mmHg','32 mmHg'],2,'ΔP = 4 × 2² = 16 mmHg.'],
['Aortic valve area example','2.2 × 21 ÷ 70','Worked example from the sheet.','cm²','LVOT area 2.2 cm², LVOT VTI 21 cm, AV VTI 70 cm. What is the aortic valve area?',['0.33 cm²','0.66 cm²','1.5 cm²','6.6 cm²'],1,'AVA = 2.2 × 21 ÷ 70 = 0.66 cm².']
]}
];
const COUNT=FS.reduce((a,s)=>a+s.e.length,0);
window.FQ={count:COUNT};
const L='ABCD';
let st={};try{st=JSON.parse(localStorage.getItem('spi-formula-v1')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('spi-formula-v1',JSON.stringify(st))}catch(e){}};
let si=0;
const st0=document.createElement('style');
st0.textContent='.fm-eq{font:600 1.1em/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:var(--accbg);border-left:4px solid var(--acc);padding:10px 12px;border-radius:8px;margin:8px 0;overflow-x:auto;white-space:pre-wrap;word-break:break-word}.fm-m{margin:0 0 10px}.fm-card{margin-bottom:14px}';
document.head.appendChild(st0);
const sec=document.createElement('div');sec.id='fm';sec.style.display='none';
sec.innerHTML=`<button class="chip" id="fm-bk" style="margin-bottom:12px">‹ Back to home</button>
<h2 style="margin:0 0 4px;font:600 19px/1.25 'Source Serif 4',Georgia,serif">Formula sheet · ${COUNT} equations, each with a practice question</h2>
<p class="sub" style="margin-bottom:10px">Read the equation, then answer the question to see it in action. Soft tissue is assumed (c = 1,540 m/s) unless a problem says otherwise.</p>
<div class="sq-tabs" id="fm-tabs"></div><div id="fm-sum" class="sub" style="margin:0 0 10px"></div><div id="fm-body"></div>
<div style="margin-top:12px"><button class="btn" id="fm-rt">Reset this section</button> <button class="btn" id="fm-rs">Reset all formula answers</button></div>`;
const sq=$('sq');sq.parentNode.insertBefore(sec,sq.nextSibling);
const offset=j=>{let o=QMAX+(window.IXQ?window.IXQ.count:0);for(let k=0;k<si;k++)o+=FS[k].e.length;return o+j+1};
function tabs(){$('fm-tabs').innerHTML=FS.map((s,i)=>{const d=s.e.filter((_,j)=>st[i+':'+j]).length;return`<button class="chip sm" data-s="${i}" aria-pressed="${i===si}">${i+1}. ${esc(s.n)} (${d}/${s.e.length})</button>`}).join('');
  let a=0,c=0;Object.values(st).forEach(r=>{a++;if(r.ok)c++});$('fm-sum').textContent='Answered '+a+'/'+COUNT+' · Correct '+c}
function card(j){const e=FS[si].e[j],key=si+':'+j,r=st[key];
  let h=`<div class="sq-qcard fm-card" data-card="${j}"><div class="meta">${si+1}.${j+1} · ${esc(e[0])}${r?`<span class="sq-tag ${r.ok?'ok':'bad'}">${r.ok?'Correct':'Missed'}</span>`:''}</div>
  <div class="fm-eq">${esc(e[1])}</div><p class="sub fm-m">${esc(e[2])} <b>Units:</b> ${esc(e[3])}</p><p class="q">${esc(e[4])}</p>`;
  h+=e[5].map((o,i)=>{let c='';if(r){if(i===e[6])c=' ok';else if(i===r.p)c=' bad'}return`<button class="opt${c}" data-k="${key}" data-i="${i}" ${r?'disabled':''}><span class="l">${L[i]}</span><span>${esc(o)}</span></button>`}).join('');
  if(r)h+=`<div class="fb ${r.ok?'ok':'bad'}"><strong>${r.ok?'Correct':'Incorrect'}</strong>${r.ok?'':'Correct answer: '+L[e[6]]+'. '}${esc(e[7])}</div>`;
  return h+'</div>'}
function body(){$('fm-body').innerHTML=FS[si].e.map((_,j)=>card(j)).join('')}
$('fm-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;si=+b.dataset.s;tabs();body();window.scrollTo(0,0)});
$('fm-body').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const key=b.dataset.k,p=+b.dataset.i;if(st[key])return;
  const [s,j]=key.split(':').map(Number),ok=p===FS[s].e[j][6];st[key]={p,ok};save();tabs();
  const old=$('fm-body').querySelector('[data-card="'+j+'"]');old.outerHTML=card(j)});
$('fm-rt').onclick=()=>{const ks=Object.keys(st).filter(k=>k.startsWith(si+':'));
  if(!ks.length){alert('Nothing to reset yet in this section.');return}
  if(confirm('Reset your answers for "'+FS[si].n+'"?\n\nThis clears '+ks.length+' answer'+(ks.length===1?'':'s')+' in this section only.')){ks.forEach(k=>delete st[k]);save();tabs();body()}};
window.resetFormulaAll=()=>{st={};save()};
$('fm-rs').onclick=()=>{if(confirm('Clear your formula practice answers?')){st={};save();tabs();body()}};
const hideAll=()=>['hm','qz','mk','lb','sq'].forEach(i=>{const x=$(i);if(x)x.style.display='none'});
function open(){hideAll();sec.style.display='block';tabs();body();window.scrollTo(0,0)}
$('fm-bk').onclick=()=>window.home();
const hb=document.createElement('button');hb.className='icon-btn';hb.id='fm-open';hb.type='button';hb.textContent='Formulas';hb.title='Formula sheet with practice questions';hb.onclick=open;
document.querySelector('.hdr-actions').insertBefore(hb,document.querySelector('.hdr-actions').firstChild);
['lb-open','sq-open'].forEach(id=>{const x=$(id);if(x)x.addEventListener('click',()=>{sec.style.display='none'})});
const oh=window.home;
window.home=function(){sec.style.display='none';oh.apply(this,arguments);const hm=$('hm'),w=document.createElement('div');
  w.innerHTML=`<div class="sec-lbl">Formula sheet</div><div class="hm" style="margin-bottom:16px"><button class="tc" style="border-left:4px solid var(--acc);grid-column:1 / -1"><div><h2><span class="nm">fx</span>Formula sheet · ${COUNT} equations with a practice question each</h2><small>Waves and pulses · intensity · reflection · transducer · beam · Doppler · hemodynamics · bioeffects · worked examples</small></div></button></div>`;
  w.firstElementChild.nextElementSibling.firstElementChild.addEventListener('click',e=>{e.stopPropagation();open()});
  const ref=hm.children[1]||null;while(w.firstChild)hm.insertBefore(w.firstChild,ref)};
$('bk').onclick=window.home;
window.home();
})();
