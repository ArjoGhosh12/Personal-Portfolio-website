# FloodWatch — Flash Flood Prediction System

Source: https://github.com/ArjoGhosh12/Flash-Flood-Prediction-System-for-Hilly-Regions-using-Multi-Source-Data-Theme

Two villages can receive the same rain and face different hazards. What can the shape of the land tell us about the difference?

I used Chamoli district in Uttarakhand to explore two timescales. A hillside changes slowly. Rainfall and soil moisture can change in a day. FloodWatch keeps these signals separate until the mapping stage.

I derived slope, flow accumulation, wetness and distance to streams from elevation data, then aggregated them by village. NASA IMERG rainfall and ERA5-Land soil moisture feed a district model. I compared logistic regression, random forest and XGBoost on a chronological split. The API defaults to logistic regression.

Two branches converge at hazard scoring. A digital elevation model (DEM) supports village-level terrain analysis. NASA GPM IMERG V07 precipitation and ERA5-Land observations supply daily and rolling features. The district score combines with local susceptibility. Docker packages the API and frontend separately. This Chamoli research prototype is not an operational emergency warning system.

The React dashboard maps relative susceptibility and combined hazard. Village differences come from terrain. The changing weather score is shared across the district.

Technology: Python · FastAPI · React · XGBoost · Random Forest

Limitations and future work: Verified flood events are scarce and many negative labels are provisional. Local observations and independent validation would be essential before considering any warning use. This prototype cannot issue reliable emergency forecasts.

Implementation: https://github.com/ArjoGhosh12/Flash-Flood-Prediction-System-for-Hilly-Regions-using-Multi-Source-Data-Theme/blob/HEAD/backend/services.py

Demo: https://flash-flood-prediction-system-for-h.vercel.app/
