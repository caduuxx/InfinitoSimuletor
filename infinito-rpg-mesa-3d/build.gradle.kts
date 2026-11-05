plugins { application }
group = "br.com.infinitorpg"
version = "0.1.0"
val jmeVersion = "3.8.1-stable"
repositories { mavenCentral() }
dependencies {
    implementation("com.google.code.gson:gson:2.11.0")
    implementation("org.jmonkeyengine:jme3-core:$jmeVersion")
    runtimeOnly("org.jmonkeyengine:jme3-desktop:$jmeVersion")
    runtimeOnly("org.jmonkeyengine:jme3-lwjgl3:$jmeVersion")
    testImplementation("org.junit.jupiter:junit-jupiter:5.11.3")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher:1.11.3")
    implementation("org.jmonkeyengine:jme3-plugins:${jmeVersion}")
}
tasks.withType<JavaCompile>().configureEach {
    options.release.set(21)
    options.encoding = "UTF-8"
}
application {
    mainClass.set("br.com.infinitorpg.Main")
    applicationName = "infinito-rpg-mesa-3d"
    applicationDefaultJvmArgs = listOf("-Dfile.encoding=UTF-8")
}
tasks.test { useJUnitPlatform() }
