# VisionDrive — Real-Time ADAS

Source: https://github.com/ArjoGhosh12/VisionDrive-ADAS

A road is constantly changing. How can a single camera tell whether the car ahead is getting closer?

I built VisionDrive to follow road users across frames. At the same time, a second pipeline follows the lane boundaries so a vehicle can be placed in the context of the road.

YOLO11n locates road users. ByteTrack associates detections across frames. Depth Anything V2 estimates metric depth from one camera. Changes in estimated distance help calculate time to collision. The lane pipeline fits curves to the left and right boundaries, then measures lateral offset and drift.

The KITTI-trained detector assigns object locations. ByteTrack maintains identities. Depth Anything V2 provides distance estimates and motion informs time to collision (TTC). Lane detection runs alongside the object pipeline. The visual warnings are experimental, not a certified automotive safety system.

Run a video or camera feed to inspect annotated detections, closing vehicles and lane departure warnings. The example image shows the detector on a KITTI frame.

Technology: Python · YOLO11n · ByteTrack · KITTI · OpenCV

Limitations and future work: I’d compare distance estimates against measured depth across lighting conditions. This is an experimental visualization. It is unsuitable for making driving decisions.

Implementation: https://github.com/ArjoGhosh12/VisionDrive-ADAS/blob/HEAD/realtime_adas.py
