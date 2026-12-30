# Ambiguity-Aware In-Car Copilot — Context-aware driving assistant

Source: https://github.com/ArjoGhosh12/Ambiguity-aware-copilot-backend

“I need tea.” Should the car find a café, suggest a break, or set a reminder?

I worked on natural language understanding for this team project. My part was to turn an incomplete instruction into possible intentions and identify the details the driver had actually supplied.

The language module supports rules and an optional LLM parser. The team’s decision policy uses context and uncertainty to choose a lookup, clarification or confirmation. A* searches the simulated road network, and a safety check can defer or block a proposed action before the system verifies its result.

Arjo contributed natural language understanding to the team’s Python and FastAPI backend. The React and Leaflet interface displays simulated routes. For example, a request for tea may need a destination or a break preference before planning. The policy can defer or reject an action. No real vehicle is controlled.

Set up a simulated vehicle and try an ambiguous request. A follow-up can narrow the goal to a café, after which the assistant can propose a stop for confirmation. The illustration here is a scripted example.

Technology: Python · React · Leaflet · LLMs · A* · Constraint solving

Limitations and future work: I’d examine how the parser handles corrections halfway through a request. The project simulates actions in Bhubaneswar and does not control a real car.

Implementation: https://github.com/ArjoGhosh12/Ambiguity-aware-copilot-backend/blob/HEAD/module_10_integration/agent.py

Frontend: https://github.com/ArjoGhosh12/Ambiguity-aware-copilot-frontend

Demo: https://ambiguity-aware-copilot-backend-oxt.vercel.app/
