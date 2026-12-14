import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { lookupKeys } from "@/features/lookups/constants";
import { courseKeys, groupKeys } from "../constants";
import {
  getAllCourses,
  createGroup,
  getAllGroups,
  updateGroup,
  getGroupById,
  getGroupStats,
  addStudent,
  bulkAddStudents,
  removeStudent,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../api";
import type {
  AddStudentDto,
  BulkAddStudentsDto,
  CreateCourseDto,
  CreateGroupDto,
  UpdateCourseDto,
  UpdateGroupDto,
} from "../types";

// COURSES
export const useCourses = (params?: Record<string, string | undefined>) => {
  return useQuery({
    queryKey: courseKeys.allCourses(params),
    queryFn: () => getAllCourses(params),
  });
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCourseDto) => createCourse(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseKeys.allCourses() });
      queryClient.invalidateQueries({ queryKey: lookupKeys.all() });
    },
  });
};

export const useUpdateCourse = (courseId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateCourseDto) => updateCourse(courseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseKeys.allCourses() });
      queryClient.invalidateQueries({ queryKey: lookupKeys.all() });
      queryClient.invalidateQueries({
        queryKey: courseKeys.oneCourseById(courseId),
      });
    },
  });
};

export const useDeleteCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: string) => deleteCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseKeys.allCourses() });
      queryClient.invalidateQueries({ queryKey: lookupKeys.all() });
    },
  });
};

// GROUPS
export const useGroups = () => {
  const [searchParams] = useSearchParams();
  const params = {
    courseId:
      searchParams.get("course") == "all"
        ? undefined
        : searchParams.get("course") || undefined,
    search: searchParams.get("search") || undefined,
    isActive:
      searchParams.get("status") === "active"
        ? "true"
        : searchParams.get("status") === "archive"
          ? "false"
          : undefined,
  };

  return useQuery({
    queryKey: groupKeys.allGroups(params),
    queryFn: () => getAllGroups(params),
  });
};

export const useCreateGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateGroupDto) => createGroup(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.allGroups() });
      queryClient.invalidateQueries({ queryKey: lookupKeys.all() });
    },
  });
};

export const useUpdateGroup = (groupId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateGroupDto) => updateGroup(groupId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.allGroups() });
      queryClient.invalidateQueries({ queryKey: lookupKeys.all() });
      queryClient.invalidateQueries({
        queryKey: groupKeys.oneGroupById(groupId),
      });
    },
  });
};

export const useGroup = (groupId: string) => {
  return useQuery({
    queryKey: groupKeys.oneGroupById(groupId),
    queryFn: () => getGroupById(groupId),
    enabled: !!groupId,
  });
};

export const useGroupStats = (groupId: string) => {
  return useQuery({
    queryKey: groupKeys.groupStats(groupId),
    queryFn: () => getGroupStats(groupId),
    enabled: !!groupId,
  });
};

export const useAddStudent = (groupId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AddStudentDto) => addStudent(groupId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: groupKeys.oneGroupById(groupId),
      });
    },
  });
};

export const useBulkAddStudents = (groupId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BulkAddStudentsDto) => bulkAddStudents(groupId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: groupKeys.oneGroupById(groupId),
      });
    },
  });
};

export const useRemoveStudent = (groupId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studentId: string) => removeStudent(groupId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: groupKeys.oneGroupById(groupId),
      });
    },
  });
};
