require 'json'
manifest = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |spec|
  spec.name = 'EliNativeGlass'
  spec.version = manifest['version']
  spec.summary = manifest['description']
  spec.homepage = 'https://github.com/ELI-team/ELI'
  spec.license = { :type => 'MIT', :file => 'LICENSE' }
  spec.author = 'ELI-team'
  spec.source = { :git => 'https://github.com/ELI-team/ELI.git', :tag => "native-glass-v#{spec.version}" }
  spec.platforms = min_supported_versions
  spec.source_files = 'ios/**/*.{h,m,mm}'
  install_modules_dependencies(spec)
end
