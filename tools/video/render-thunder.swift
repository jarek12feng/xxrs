// macOS native renderer. First decode the two source WebP images with dwebp.
// swift tools/video/render-thunder.swift /tmp/thunder-storm.png /tmp/thunder-clear.png public/video/thunder-cloudbreak-v1.mp4
import Foundation
import AVFoundation
import CoreImage
import CoreVideo
let args = CommandLine.arguments
let width = 1920, height = 1080, fps: Int32 = 24
let bounds = CGRect(x: 0, y: 0, width: width, height: height)
func source(_ path: String) -> CIImage {
 let image = CIImage(contentsOf: URL(fileURLWithPath: path))!
 return image.transformed(by: CGAffineTransform(scaleX: Double(width)/image.extent.width, y: Double(height)/image.extent.height))
}
let storm = source(args[1]), clear = source(args[2])
let url = URL(fileURLWithPath: args[3])
try? FileManager.default.removeItem(at: url)
let writer = try AVAssetWriter(outputURL: url, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: width, AVVideoHeightKey: height, AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 5000000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel]])
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: width, kCVPixelBufferHeightKey as String: height, kCVPixelBufferIOSurfacePropertiesKey as String: [:]])
writer.add(input)
writer.startWriting(); writer.startSession(atSourceTime: .zero)
let context = CIContext()
for frame in 0..<192 {
 autoreleasepool {
  while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.005) }
  let time = Double(frame)/24
  let progress = min(1, max(0, (time-0.6)/5.6))
  let radius = progress * 2600 - 500
  let mask = CIFilter(name: "CIRadialGradient", parameters: ["inputCenter": CIVector(x: 1056, y: 842), "inputRadius0": max(0,radius), "inputRadius1": max(1,radius+700), "inputColor0": CIColor(red: 1, green: 1, blue: 1, alpha: 1), "inputColor1": CIColor(red: 0, green: 0, blue: 0, alpha: 1)])!.outputImage!
  let blend = clear.applyingFilter("CIBlendWithMask", parameters: [kCIInputBackgroundImageKey: storm, kCIInputMaskImageKey: mask])
  let zoom = 1.025 - Double(frame)/191 * 0.025
  let image = blend.transformed(by: CGAffineTransform(a: zoom, b: 0, c: 0, d: zoom, tx: (1-zoom)*960, ty: (1-zoom)*540)).cropped(to: bounds)
  var pixel: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pixel)
  context.render(image, to: pixel!)
  precondition(adaptor.append(pixel!, withPresentationTime: CMTime(value: Int64(frame), timescale: fps)), "Failed to append frame")
 }
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed { fatalError("Encoding failed: \(String(describing: writer.error))") }
print("Rendered 192 frames, 1920x1080, 24 fps, 8 seconds: \(url.path)")
