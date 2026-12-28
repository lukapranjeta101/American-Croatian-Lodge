import VideoToolbox
import CoreImage
import AppKit
typealias C=VTSuperResolutionScalerConfiguration
let a=CommandLine.arguments
print("supported",C.isSupported,"factors",C.supportedScaleFactors)
guard C.isSupported else{exit(1)}
let scale=Int(C.supportedScaleFactors.max() ?? 4)
let ctx=CIContext(options:[.workingColorSpace:CGColorSpace(name:CGColorSpace.sRGB)!])
let sRGB=CGColorSpace(name:CGColorSpace.sRGB)!
for f in a.dropFirst(2){
  let u=URL(fileURLWithPath:f); let im=CIImage(contentsOf:u,options:[.applyOrientationProperty:true])!
  let w=Int(im.extent.width),h=Int(im.extent.height)
  guard let c=C(frameWidth:w,frameHeight:h,scaleFactor:scale,inputType:.image,usePrecomputedFlow:false,qualityPrioritization:.normal,revision:C.defaultRevision) else{print("no config",f,w,h);continue}
  print(u.lastPathComponent,w,h,"model status",c.configurationModelStatus.rawValue)
  if a[1]=="check"{print(c.sourcePixelBufferAttributes);break}
  func buf(_ d:[String:any Sendable],_ w:Int,_ h:Int)->CVPixelBuffer{var p:CVPixelBuffer?
    var at=d as [String:Any]; at[kCVPixelBufferWidthKey as String]=w; at[kCVPixelBufferHeightKey as String]=h
    let fm=(d[kCVPixelBufferPixelFormatTypeKey as String] as? NSNumber)?.uint32Value ?? ((d[kCVPixelBufferPixelFormatTypeKey as String] as? [NSNumber])?.first?.uint32Value ?? kCVPixelFormatType_64RGBAHalf)
    let r=CVPixelBufferCreate(nil,w,h,fm,at as CFDictionary,&p); if r != 0{print("buffer",r)}; return p!}
  let s=buf(c.sourcePixelBufferAttributes,w,h), d=buf(c.destinationPixelBufferAttributes,w*scale,h*scale)
  ctx.render(im,to:s,bounds:im.extent,colorSpace:sRGB)
  CVBufferSetAttachment(d,kCVImageBufferCGColorSpaceKey,sRGB,.shouldPropagate)
  let p=VTFrameProcessor()
  do{ try p.startSession(configuration:c)
    let sf=VTFrameProcessorFrame(buffer:s,presentationTimeStamp:.zero)!, df=VTFrameProcessorFrame(buffer:d,presentationTimeStamp:.zero)!
    let pr=VTSuperResolutionScalerParameters(sourceFrame:sf,previousFrame:nil,previousOutputFrame:nil,opticalFlow:nil,submissionMode:.random,destinationFrame:df)!
    let sem=DispatchSemaphore(value:0); var err:Error?
    p.process(parameters:pr){_,e in err=e;sem.signal()}
    sem.wait(); p.endSession(); if let e=err{print("ERR",e);continue}
    let o=CIImage(cvPixelBuffer:d,options:[.colorSpace:sRGB])
    try ctx.writePNGRepresentation(of:o,to:URL(fileURLWithPath:a[1]).appendingPathComponent(u.deletingPathExtension().lastPathComponent+".png"),format:.RGBA8,colorSpace:sRGB)
    print("ok",o.extent.size)
  }catch{print("ERR",error)}
}
