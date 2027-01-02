package com.recomplog.app

import androidx.activity.result.ActivityResult
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.BodyFatRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.records.metadata.Metadata
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.ZoneId

/**
 * Health Connect, the parts the Health plugin can't do:
 * - one permission screen for everything Recomp Log uses (so there is a single Connect button),
 * - saving a finished workout as an exercise session.
 * Reading samples still goes through the Health plugin.
 */
@CapacitorPlugin(name = "HealthExtra")
class HealthExtraPlugin : Plugin() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)

    // What each permission is called on the JavaScript side.
    private val perms: Map<String, String> = linkedMapOf(
        "weight" to HealthPermission.getReadPermission(WeightRecord::class),
        "bodyFat" to HealthPermission.getReadPermission(BodyFatRecord::class),
        "heartRate" to HealthPermission.getReadPermission(HeartRateRecord::class),
        "steps" to HealthPermission.getReadPermission(StepsRecord::class),
        "sleep" to HealthPermission.getReadPermission(SleepSessionRecord::class),
        "restingHeartRate" to HealthPermission.getReadPermission(RestingHeartRateRecord::class),
        "heartRateVariability" to HealthPermission.getReadPermission(HeartRateVariabilityRmssdRecord::class),
        "workouts" to HealthPermission.getReadPermission(ExerciseSessionRecord::class),
        "saveWorkouts" to HealthPermission.getWritePermission(ExerciseSessionRecord::class),
    )

    private fun client(): HealthConnectClient? =
        if (HealthConnectClient.getSdkStatus(context) == HealthConnectClient.SDK_AVAILABLE) HealthConnectClient.getOrCreate(context) else null

    private fun grantedNames(granted: Set<String>): JSArray {
        val out = JSArray()
        perms.forEach { (name, p) -> if (granted.contains(p)) out.put(name) }
        return out
    }

    /** { available, granted: [names] } */
    @PluginMethod
    fun status(call: PluginCall) {
        val c = client()
        if (c == null) { call.resolve(JSObject().put("available", false).put("granted", JSArray())); return }
        scope.launch {
            try {
                val g = c.permissionController.getGrantedPermissions()
                call.resolve(JSObject().put("available", true).put("granted", grantedNames(g)))
            } catch (e: Exception) { call.reject(e.message ?: "status failed") }
        }
    }

    /** Shows Health Connect's permission screen once, for every type. Resolves with { available, granted }. */
    @PluginMethod
    fun requestAll(call: PluginCall) {
        if (client() == null) { call.resolve(JSObject().put("available", false).put("granted", JSArray())); return }
        val intent = PermissionController.createRequestPermissionResultContract().createIntent(context, perms.values.toSet())
        startActivityForResult(call, intent, "onPermissions")
    }

    @ActivityCallback
    private fun onPermissions(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        val c = client() ?: run { call.resolve(JSObject().put("available", false).put("granted", JSArray())); return }
        // Read back what is granted now: the screen's own result can leave out types granted earlier.
        scope.launch {
            try {
                val g = c.permissionController.getGrantedPermissions()
                call.resolve(JSObject().put("available", true).put("granted", grantedNames(g)))
            } catch (e: Exception) { call.reject(e.message ?: "permission check failed") }
        }
    }

    /**
     * Saves (or updates) a workout: { id, start, end (ms), title, kind: 'strength' | 'hiit' | 'cardio' }.
     * The id keeps it to one record per workout, however often it's saved.
     */
    @PluginMethod
    fun saveWorkout(call: PluginCall) {
        val c = client() ?: run { call.reject("unavailable"); return }
        val id = call.getString("id") ?: run { call.reject("id missing"); return }
        val startMs = call.getDouble("start")?.toLong() ?: run { call.reject("start missing"); return }
        val endMs = call.getDouble("end")?.toLong() ?: run { call.reject("end missing"); return }
        if (endMs <= startMs) { call.reject("end must be after start"); return }
        val type = when (call.getString("kind")) {
            "hiit" -> ExerciseSessionRecord.EXERCISE_TYPE_HIGH_INTENSITY_INTERVAL_TRAINING
            "cardio" -> ExerciseSessionRecord.EXERCISE_TYPE_EXERCISE_CLASS
            else -> ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING
        }
        val start = Instant.ofEpochMilli(startMs)
        val end = Instant.ofEpochMilli(endMs)
        val zone = ZoneId.systemDefault().rules
        scope.launch {
            try {
                val granted = c.permissionController.getGrantedPermissions()
                if (!granted.contains(perms.getValue("saveWorkouts"))) { call.reject("not allowed"); return@launch }
                val rec = ExerciseSessionRecord(
                    startTime = start, startZoneOffset = zone.getOffset(start),
                    endTime = end, endZoneOffset = zone.getOffset(end),
                    metadata = Metadata.manualEntry(clientRecordId = id, clientRecordVersion = System.currentTimeMillis()),
                    exerciseType = type,
                    title = call.getString("title"),
                )
                c.insertRecords(listOf(rec))
                call.resolve()
            } catch (e: Exception) { call.reject(e.message ?: "save failed") }
        }
    }
}
