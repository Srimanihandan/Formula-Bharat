export interface RuleSubSection {
  id: string;
  title: string;
  description: string;
  rules: {
    code: string;
    text: string;
    isFBUpdate?: boolean; // Highlight updates in Green
    isDVUpdate?: boolean; // Highlight DV-specific in Purple
    complianceCheck?: string; // Checklist tip for our specific team
  }[];
}

export interface RuleCategory {
  id: string;
  title: string;
  icon: string;
  subsections: RuleSubSection[];
}

export const POINTS_TABLE = {
  categories: [
    { event: "Business Plan Presentation", pointsCV_EV: "75 Points", pointsDC: "-" },
    { event: "Cost & Manufacturing", pointsCV_EV: "100 Points", pointsDC: "-" },
    { event: "Engineering Design", pointsCV_EV: "150 Points", pointsDC: "150 Points" },
    { event: "Skid Pad / [DC] Driverless Skidpad", pointsCV_EV: "75 Points", pointsDC: "75 Points" },
    { event: "Acceleration / [DC] Driverless Acceleration", pointsCV_EV: "75 Points", pointsDC: "75 Points" },
    { event: "Autocross / [DC] Driverless Autocross", pointsCV_EV: "100 Points", pointsDC: "100 Points" },
    { event: "Endurance / [DC] Trackdrive", pointsCV_EV: "325 Points", pointsDC: "200 Points" },
    { event: "Efficiency", pointsCV_EV: "100 Points", pointsDC: "-" },
  ],
  totalCV_EV: "1000 Points",
  totalDC: "600 Points"
};

export const RULEBOOK_SECTIONS: RuleCategory[] = [
  {
    id: "admin",
    title: "A: Administrative Regulations",
    icon: "ShieldAlert",
    subsections: [
      {
        id: "overview",
        title: "A1: Competition Overview",
        description: "General categories, procedure, and structure of Formula Bharat 2027.",
        rules: [
          {
            code: "A1.1.1",
            text: "The competition challenges teams of university students to conceive, design, fabricate, develop and compete with small, formula style, race cars.",
            complianceCheck: "Our chassis model has been locked to ensure strict single-seat compliance."
          },
          {
            code: "A1.2.1",
            text: "The competition is split into Internal Combustion Engine Vehicle (CV) and Electric Vehicle (EV) categories.",
          },
          {
            code: "A1.2.6",
            text: "Teams registered for Formula Bharat 2027 under the Electric Vehicle (EV) Category can choose to take part in the Driverless Cup (DC).",
            isFBUpdate: true,
            isDVUpdate: true,
            complianceCheck: "Our vehicle E07 is fully equipped for EV but also integrates our custom AS Stack for the Driverless Cup!"
          }
        ]
      },
      {
        id: "eligibility",
        title: "A2: Vehicle Eligibility",
        description: "Student status, chassis restrictions, and rules for second-year vehicles.",
        rules: [
          {
            code: "A2.1.1",
            text: "Vehicles must be conceived, designed and maintained by student team members without direct involvement from external professional engineers, racers, or machinists.",
          },
          {
            code: "A2.3.1",
            text: "Second year vehicles must be modified to comply with the rule book of the current competition year. Only applicable to the Electric Category.",
            isFBUpdate: true,
            complianceCheck: "We have fully compiled our Second Year Vehicle Compliance Report (SVCR) to outline structural revisions since last year."
          },
          {
            code: "A2.3.2",
            text: "Note: For the FB2027 competition, first year vehicles that participated at FB2026 will be considered as second year vehicles.",
            isFBUpdate: true
          }
        ]
      },
      {
        id: "conduct",
        title: "A3: Rules of Conduct",
        description: "Official instructions, arguments with officials, protests, and penalties.",
        rules: [
          {
            code: "A3.2.1",
            text: "Failure of a team member to follow an instruction or command directed specifically to that team will result in 25 penalty points being deducted.",
          },
          {
            code: "A3.3.1",
            text: "Argument with, or disobedience to, any official will result in the team being eliminated from the competition.",
            complianceCheck: "All operators must exhibit absolute sportsmanship and immediately comply with pit marshal directives."
          },
          {
            code: "A3.4.1",
            text: "Unsportsmanlike conduct leads to 25 penalty points deduction. A second violation results in immediate expulsion from the competition."
          }
        ]
      },
      {
        id: "requirements",
        title: "A4: General Requirements",
        description: "Team structure, captain responsibility, ESOs, and ASR officers.",
        rules: [
          {
            code: "A4.3.1",
            text: "Team members must be enrolled as degree-seeking students. Students from any academic discipline are eligible to participate.",
            isFBUpdate: true,
            complianceCheck: "Our team list includes students from CS, EE, Mech, and Business to fully handle static and dynamic events."
          },
          {
            code: "A4.8.1",
            text: "[EV ONLY] Every participating team has to appoint one to four Electrical System Officers (ESOs) for the competition.",
            complianceCheck: "Anish K. and Sneha M. are registered as our primary ESOs."
          },
          {
            code: "A4.9.1",
            text: "[DC ONLY] The participating team must appoint at least one Autonomous System Responsible (ASR). This person is responsible for all autonomous operations.",
            isFBUpdate: true,
            isDVUpdate: true,
            complianceCheck: "Neha S. is designated as our team ASR and must keep the RES remote control at all times during AS runs."
          }
        ]
      },
      {
        id: "penalties",
        title: "A5: Submissions & Penalties",
        description: "Required documents, late penalties, and formatting guidelines.",
        rules: [
          {
            code: "A5.1.1",
            text: "Documents like IAD, SES, SE3D, BPPV, BPEFS, TVSD, CRD, ESF, and ASRQ must be uploaded by the defined deadlines.",
          },
          {
            code: "A5.3.1",
            text: "Late submissions incur 10 points penalty per 24 hours. Non-submission after 7 days results in de-registration (DR) from the event.",
            complianceCheck: "All engineering sheets are currently pre-submitted and approved."
          },
          {
            code: "A5.3.3",
            text: "Incorrect file type: 5 penalty points. Incorrect file naming: 2 penalty points. Exceeding page/slide limit: 2 penalty points.",
            isFBUpdate: true
          }
        ]
      },
      {
        id: "safety",
        title: "A6: General Safety & Pit Rules",
        description: "Onsite safety protocols, vehicle movement, and power tool usage.",
        rules: [
          {
            code: "A6.5.3",
            text: "Work that generates hazardous debris and dust, e.g. sanding or cutting of carbon fiber, must be performed in the designated power tools area.",
            isFBUpdate: true,
            complianceCheck: "Sanding or carbon composite modifications are restricted strictly to the designated compound area. Eye and ear protection mandatory."
          },
          {
            code: "A6.7.3",
            text: "[EV ONLY] The detachable key of the Tractive System Master Switch (TSMS) must be completely removed and kept by an ESO.",
          },
          {
            code: "A6.7.4",
            text: "[DC ONLY] The detachable key of the ASMS must be completely removed and kept by an ASR.",
            isFBUpdate: true,
            isDVUpdate: true,
            complianceCheck: "Always implement the physical lockout/tagout of the ASMS whenever our vehicle is being pushed."
          },
          {
            code: "A6.7.5",
            text: "Vehicles must be pushed at a normal walking pace by means of a pushbar, with a driver in full gear in the cockpit.",
          }
        ]
      }
    ]
  },
  {
    id: "technical",
    title: "T: General Technical Requirements",
    icon: "Cpu",
    subsections: [
      {
        id: "t_definitions",
        title: "T1: Driving Mode Definitions",
        description: "Driving modes and general definitions for manual versus autonomous runs.",
        rules: [
          {
            code: "T1.4.1",
            text: "Manual Mode: A vehicle is in manual mode when driven by a human driver. In this case, the ASMS must be off (AS deactivated).",
            isFBUpdate: true
          },
          {
            code: "T1.4.2",
            text: "Autonomous Mode: A vehicle is in autonomous mode when the AS is activated. There must be no person inside the vehicle.",
            isFBUpdate: true,
            isDVUpdate: true,
            complianceCheck: "The cockpit must be verified completely empty prior to arming the AS state."
          }
        ]
      },
      {
        id: "t_design",
        title: "T2: General Design Requirements",
        description: "Chassis configuration, ground clearance, and suspension rules.",
        rules: [
          {
            code: "T2.2.1",
            text: "The minimum static ground clearance of any portion of the vehicle, other than the tires, including a driver, must be 30 mm.",
            complianceCheck: "Our chassis floor clearance is currently configured at 35mm to account for track roughness."
          },
          {
            code: "T2.4.1",
            text: "Fully operational front and rear suspension systems required with a usable wheel travel of at least 50 mm and minimum jounce of 25 mm."
          },
          {
            code: "T2.8.1",
            text: "The vehicle must have a wheelbase of at least 1525 mm.",
            complianceCheck: "Our wheelbase is precisely 1540 mm."
          }
        ]
      },
      {
        id: "t_cockpit",
        title: "T4: Cockpit & Driver Safety",
        description: "Cockpit opening, internal cross-section, firewall, and egress regulations.",
        rules: [
          {
            code: "T4.8.1",
            text: "A firewall must separate the driver compartment from all fuel, high voltage, and hydraulic components.",
          },
          {
            code: "T4.8.7",
            text: "[EV ONLY] The TS firewall must compose of two layers: a 0.5mm grounded aluminum layer facing the TS, and an insulating, fire-retardant layer (not CFRP) facing the driver.",
            complianceCheck: "Our firewall incorporates a 0.6mm grounded Aluminum sheet mated to a high-density FR4 fiberglass composite layer."
          },
          {
            code: "T4.11.1",
            text: "All drivers must be able to exit to the side of the vehicle in less than 5 seconds, starting in fully belted driving position.",
            complianceCheck: "Our test driver recorded an average egress time of 3.8 seconds during practice."
          }
        ]
      },
      {
        id: "t_brakes",
        title: "T6: Brake System Guidelines",
        description: "Hydraulic circuits, brake-by-wire bans, and mechanical strength requirements.",
        rules: [
          {
            code: "T6.1.1",
            text: "The vehicle must be equipped with a hydraulic brake system that acts on all four wheels and is operated by a single control.",
          },
          {
            code: "T6.1.6",
            text: "Brake-by-wire systems are strictly prohibited.",
            complianceCheck: "Our vehicle uses a dual-circuit AP Racing master cylinder setup, completely mechanical."
          },
          {
            code: "T6.1.11",
            text: "The brake pedal, including pedal face and mounting, must be designed to withstand a force of 2 kN without failure.",
            complianceCheck: "Finite Element Analysis (FEA) has verified our CNC-milled 7075-T6 aluminum brake pedal stands up to 2.4 kN of stress."
          },
          {
            code: "T6.1.13",
            text: "Adjustable pedals must have a positive stop to prevent loosening from the chassis.",
            isFBUpdate: true
          }
        ]
      },
      {
        id: "t_aerodynamics",
        title: "T8: Aerodynamic Restrictions",
        description: "Wings, endplates, height limits, and length/width constraints.",
        rules: [
          {
            code: "T8.2.1",
            text: "Aerodynamic devices forward of the front axle must be lower than 500 mm. Rear wings must be lower than 1.1 m from the ground.",
            isFBUpdate: true,
            complianceCheck: "Our rear wing is mounted at a height of 1.05m, conforming exactly."
          },
          {
            code: "T8.2.3",
            text: "Aerodynamic devices must not extend more than 250 mm behind the rear tires or more than 700 mm forward of the front tires."
          }
        ]
      },
      {
        id: "t_electrical",
        title: "T11: Electrical Components & Switches",
        description: "LV battery, master switches, shutdown buttons, and emergency loop inputs.",
        rules: [
          {
            code: "T11.1.7",
            text: "Batteries to operate a real-time clock as well as battery-operated driver communication and onboard cameras are not part of the LVS system.",
            isFBUpdate: true
          },
          {
            code: "T11.2.1",
            text: "Master switches must be rotary-type mechanical switches with a red, removable handle.",
          },
          {
            code: "T11.3.2",
            text: "The LVMS must be mounted in the middle of a completely red circular area of >=50 mm diameter on a high-contrast background.",
            complianceCheck: "Our LVMS is mounted on a high-visibility laser-cut plate matching these specifications."
          },
          {
            code: "T11.4.1",
            text: "A system of three red push-pull or push-rotate mechanical shutdown buttons must be installed on the vehicle (one cockpit, two lateral)."
          },
          {
            code: "T11.6.1",
            text: "[EV] BSPD must open the shutdown circuit when hard braking occurs whilst >= 5 kW power is delivered to the motors.",
            complianceCheck: "The BSPD is a standalone, non-programmable analog circuit that monitors brake pressure and current transducer signals."
          }
        ]
      },
      {
        id: "t_autonomous",
        title: "T14: Autonomous Systems (AS)",
        description: "Remote Emergency System, ASMS, ASSI status lights, and mission selector.",
        rules: [
          {
            code: "T14.3.3",
            text: "The RES must have two functions: arming/disarming SDC and triggering the selected autonomous mission.",
            isDVUpdate: true
          },
          {
            code: "T14.5.1",
            text: "Each vehicle must be equipped with an Autonomous System Master Switch (ASMS) mounted in a completely blue circular area.",
            isDVUpdate: true
          },
          {
            code: "T14.9.1",
            text: "The vehicle must include three ASSI status indicators: AS Off (Off), AS Ready (Yellow continuous), AS Driving (Yellow flashing), AS Emergency (Blue flashing), AS Finished (Blue continuous).",
            isDVUpdate: true,
            complianceCheck: "Our triple-light LED array is mounted on the roll hoop and rear center, visible from all angles."
          },
          {
            code: "T14.10.1",
            text: "The AS must support missions: Acceleration, Skidpad, Autocross, Trackdrive, EBS Test, Inspection, and Manual.",
            isDVUpdate: true
          }
        ]
      }
    ]
  },
  {
    id: "electric",
    title: "EV: Electric Vehicle Rules",
    icon: "Zap",
    subsections: [
      {
        id: "ev_powertrain",
        title: "EV2: Electric Powertrain & Power limits",
        description: "Maximum TS power, overcurrent fuses, and regenerative regulations.",
        rules: [
          {
            code: "EV2.2.1",
            text: "The tractive system power at the outlet of the TSAC must not exceed 80 kW.",
            complianceCheck: "Our motor controller has an hardcoded analog current clamping loop to guarantee power does not spike above 78 kW."
          },
          {
            code: "EV2.2.2",
            text: "The tractive system current at the outlet of the TSAC must not exceed 500 A.",
            isFBUpdate: true,
            complianceCheck: "Our main accumulator fuse is rated at 450A to ensure safety margin."
          },
          {
            code: "EV2.2.3",
            text: "Regenerating energy is allowed and unrestricted with regard to power.",
            isFBUpdate: true
          }
        ]
      },
      {
        id: "ev_storage",
        title: "EV5: Accumulator Design & Monitoring",
        description: "TSAC mechanical design, AMS cell monitoring, and temperature sensing.",
        rules: [
          {
            code: "EV5.3.2",
            text: "Each accumulator segment must not exceed a maximum static voltage of 120 VDC, a maximum energy of 6 MJ, and a maximum mass of 12 kg."
          },
          {
            code: "EV5.5.15",
            text: "The TSAC must be mounted using at least 4 attachment points.",
            isFBUpdate: true,
            complianceCheck: "Our TSAC features 6 heavy-duty welded chassis tabs utilizing 8mm grade 8.8 bolts."
          },
          {
            code: "EV5.8.3",
            text: "The AMS must continuously measure all cell voltages, TS current, and the temperature of thermally critical cells.",
            complianceCheck: "Our Orion BMS 2 is pre-configured to log these values directly to the CAN bus every 10ms."
          },
          {
            code: "EV5.8.5",
            text: "The temperature sensor must be mounted on the electrically conducting surface of the cell, representing the maximum temperature location.",
            isFBUpdate: true,
            complianceCheck: "Sensors are placed at the negative terminal connections of all 30% sample cells as per rulebook."
          }
        ]
      },
      {
        id: "ev_safety_loop",
        title: "EV6: Shutdown Circuit & Safety Loops",
        description: "IMD, AMS, BSPD, and SDC logic routing.",
        rules: [
          {
            code: "EV6.1.2",
            text: "The shutdown circuit is a series connection of at least the LVMS, TSMS, BSPD, IMD, AMS, three shutdown buttons, BOTS, and the inertia switch.",
            complianceCheck: "Verified. Opening any single device halts the current to our AIR coils instantly, discharging the tractive loop."
          },
          {
            code: "EV6.1.5",
            text: "If the SDC is opened, the tractive voltage must drop below 60 VDC in less than 5 seconds.",
            complianceCheck: "Our automatic discharge circuit discharges the DC-link capacitors down to 12V in 2.2 seconds."
          }
        ]
      }
    ]
  },
  {
    id: "inspections",
    title: "IN: Technical Inspections Flow",
    icon: "CheckSquare",
    subsections: [
      {
        id: "in_flow",
        title: "IN1 & IN2: Inspection Order & Items",
        description: "Technical stickers, safety gear inspections, and test parameters.",
        rules: [
          {
            code: "IN1.1.2",
            text: "Technical inspection must follow this sequence: Pre-Inspection -> Accumulator Inspection -> Electrical/Mechanical Inspection -> Autonomous System Inspection -> Tilt Test -> Rain Test -> Brakes Test -> EBS Test.",
            complianceCheck: "We are aiming to queue early on Day 1 to achieve Tier 1 priority."
          },
          {
            code: "IN1.2.2",
            text: "[DC ONLY] Each vehicle must pass all parts of Technical Inspection including AS Inspection and EBS Test before it may run in Autonomous Mode.",
            isFBUpdate: true,
            isDVUpdate: true
          },
          {
            code: "IN1.2.8",
            text: "Safety-uncritical violations with no team benefit can result in 20 points penalty. If there is minor benefit, at least 40 points penalty is applied.",
            isFBUpdate: true
          },
          {
            code: "IN2.1.1",
            text: "Pre-inspection items: All helmets, driver equipment, two unused and in-date fire extinguishers, and wet/dry tire sets on rims."
          }
        ]
      },
      {
        id: "in_tests",
        title: "IN7 to IN11: Physical Pit Tests",
        description: "Tilt table, Rain test parameters, and Brake test criteria.",
        rules: [
          {
            code: "IN7.1.3",
            text: "Tilt Test: Vehicle is placed on a tilt table at 60°. There must be no fluid leaks, and all wheels must maintain contact with the table.",
            complianceCheck: "Our center of gravity calculations predict high roll stability up to 74° tilt."
          },
          {
            code: "IN9.2.7",
            text: "[EV ONLY] Rain Test: Passed if the IMD is not triggered and the TS remains active while water is sprayed for 120s and 120s after.",
            complianceCheck: "Our IP65-sealed controller and accumulator enclosures have successfully passed high-humidity laboratory tests."
          },
          {
            code: "IN11.1.1",
            text: "Brake Test: Lock all four wheels and come to a complete stop in a straight line at the end of an acceleration run.",
            complianceCheck: "All four tires have been verified to lock up simultaneously in manual testing, achieving high deceleration."
          },
          {
            code: "IN11.1.7",
            text: "During the Brake Test, tire pressure may be max 1.0 bar above cold pressure.",
            isFBUpdate: true
          }
        ]
      }
    ]
  }
];
